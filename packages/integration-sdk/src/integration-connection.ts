import { readFile } from "node:fs/promises";
import { resolveCredential, type ClientCredentials } from "./credentials.js";
import { setTimeout as delay } from "node:timers/promises";
import { createUser } from "@nats-io/jwt";
import {
  connect,
  jwtAuthenticator,
  type Subscription,
} from "@nats-io/transport-node";
import {
  transportCredentialsSchema,
  invocationSchema,
  invocationSubject,
  replyPrefix,
  encode,
  decode,
  type Invocation,
  type InvocationReply,
  type IntegrationEventType,
} from "@caleana-ai/integration-protocol/transport";

export const withinDeadline = async <T>(
  work: Promise<T>,
  signal: AbortSignal,
): Promise<T> => {
  signal.throwIfAborted();
  let abort: () => void = () => {};
  try {
    return await Promise.race([
      work,
      new Promise<never>((_resolve, reject) => {
        abort = () => reject(signal.reason);
        signal.addEventListener("abort", abort, { once: true });
      }),
    ]);
  } finally {
    signal.removeEventListener("abort", abort);
  }
};

export type IntegrationConnectionOptions = ClientCredentials & {
  apiUrl: string;
  integrationId: string;
  eventTypes: readonly IntegrationEventType[];
  handleEvent?: (
    request: Invocation,
    signal: AbortSignal,
  ) => Promise<InvocationReply>;
  handleLookup?: (
    request: Invocation,
    signal: AbortSignal,
  ) => Promise<InvocationReply>;
  onError: (error: unknown) => void;
  prepare?: (signal: AbortSignal) => Promise<void>;
  fetcher?: typeof fetch;
  caFile?: string;
};
export const integrationPost = async (
  {
    apiUrl,
    fetcher = fetch,
    ...credentials
  }: ClientCredentials & { apiUrl: string; fetcher?: typeof fetch },
  path: string,
  body: unknown,
  signal: AbortSignal,
): Promise<unknown> => {
  const response = await fetcher(
    `${apiUrl.replace(/\/graphql\/?$/, "")}/${path}`,
    {
      method: "POST",
      redirect: "error",
      signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resolveCredential(credentials)}`,
      },
      body: JSON.stringify(body),
    },
  );
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error("Integration request rejected");
  }
  return response.json();
};

/** One outbound binding connection; no queue consumer and no message replay. */
export const startIntegrationConnection = (
  options: IntegrationConnectionOptions,
  connectTransport = connect,
) => {
  const controller = new AbortController();
  const pending = new Set<Promise<void>>();
  const run = async () => {
    let prepared = false;
    let retirePrevious: (() => void) | undefined;
    while (!controller.signal.aborted) {
      let renewed = false;
      try {
        if (!prepared) {
          if (options.prepare) {
            const signal = AbortSignal.any([
              controller.signal,
              AbortSignal.timeout(10_000),
            ]);
            await withinDeadline(options.prepare(signal), signal);
          }
          prepared = true;
        }
        const key = createUser();
        const credentials = transportCredentialsSchema.parse(
          await integrationPost(
            options,
            "integration-transport/credentials",
            {
              integrationId: options.integrationId,
              publicKey: key.getPublicKey(),
              eventTypes: options.eventTypes,
              lookups: Boolean(options.handleLookup),
            },
            AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]),
          ),
        );
        if (credentials.integrationId !== options.integrationId)
          throw new Error("Invalid binding credentials");
        const caFile = options.caFile ?? process.env.INTEGRATION_NATS_CA_FILE;
        const ca = caFile ? await readFile(caFile, "utf8") : undefined;
        const nc = await connectTransport({
          servers: credentials.servers,
          authenticator: jwtAuthenticator(credentials.jwt, key.getSeed()),
          tls: ca ? { ca } : {},
          reconnect: false,
          timeout: 5000,
        });
        if (controller.signal.aborted) {
          await nc.close();
          break;
        }
        const connectionPending = new Set<Promise<void>>();
        const subscriptions: Subscription[] = [];
        const close = () => {
          void nc.close();
        };
        controller.signal.addEventListener("abort", close, { once: true });
        let renew: () => void = () => {};
        const renewal = new Promise<void>((resolve) => {
          renew = resolve;
        });
        // Stop admitting work with enough JWT lifetime left for every accepted deadline.
        const timer = setTimeout(
          () => {
            renewed = true;
            renew();
          },
          Math.max(
            1000,
            credentials.expiresAt * 1000 -
              Date.now() -
              330_000 -
              Math.random() * 20_000,
          ),
        );
        for (const operation of ["event", "lookup"] as const) {
          const handle =
            operation === "event" ? options.handleEvent : options.handleLookup;
          if (!handle) continue;
          subscriptions.push(
            nc.subscribe(
              invocationSubject(
                credentials.workspaceId,
                credentials.integrationId,
                operation,
              ),
              {
                queue: "adapters",
                callback: (error, message) => {
                  if (error) {
                    options.onError(error);
                    return;
                  }
                  const work = async () => {
                    const invocation = invocationSchema.parse(
                      decode(message.data),
                    );
                    if (
                      invocation.workspaceId !== credentials.workspaceId ||
                      invocation.integrationId !== credentials.integrationId ||
                      !message.reply?.startsWith(
                        `${replyPrefix(credentials.workspaceId, credentials.integrationId)}.`,
                      )
                    )
                      return;
                    if (
                      invocation.deadline <= Date.now() ||
                      invocation.deadline >
                        credentials.expiresAt * 1000 - 5000 ||
                      pending.size >= 8
                    ) {
                      message.respond(
                        encode({ id: invocation.id, outcome: "failed" }),
                      );
                      return;
                    }
                    const signal = AbortSignal.any([
                      controller.signal,
                      AbortSignal.timeout(invocation.deadline - Date.now()),
                    ]);
                    const accepted = Promise.resolve().then(() => {
                      signal.throwIfAborted();
                      return handle(invocation, signal);
                    });
                    try {
                      let result: InvocationReply;
                      try {
                        result = await withinDeadline(accepted, signal);
                      } catch (error) {
                        if (!controller.signal.aborted) options.onError(error);
                        result = { id: invocation.id, outcome: "indeterminate" };
                      }
                      if (!signal.aborted) message.respond(encode(result));
                    } finally {
                      // Deadline observers stop replying; accepted physical work still owns its slot.
                      await accepted.then(
                        () => {},
                        () => {},
                      );
                    }
                  };
                  const task = work().catch(options.onError);
                  pending.add(task);
                  connectionPending.add(task);
                  void task.finally(() => {
                    pending.delete(task);
                    connectionPending.delete(task);
                  });
                },
              },
            ),
          );
        }
        const retire = () => {
          clearTimeout(timer);
          for (const subscription of subscriptions) subscription.unsubscribe();
          const drain = async () => {
            await Promise.allSettled(connectionPending);
            await nc.close();
            controller.signal.removeEventListener("abort", close);
          };
          const draining = drain().catch(options.onError);
          pending.add(draining);
          void draining.finally(() => pending.delete(draining));
        };
        try {
          await nc.flush();
          // Queue subscriptions overlap until the replacement is ready. NATS assigns
          // each request to one subscriber; accepted provider calls are never replayed.
          retirePrevious?.();
          retirePrevious = undefined;
          await Promise.race([nc.closed(), renewal]);
        } finally {
          if (renewed && !controller.signal.aborted) retirePrevious = retire;
          else retire();
        }
      } catch (error) {
        if (!controller.signal.aborted) options.onError(error);
      }
      if (!controller.signal.aborted && !renewed) {
        try {
          await delay(500 + Math.random() * 20_000, undefined, {
            signal: controller.signal,
          });
        } catch (error) {
          if (!controller.signal.aborted) options.onError(error);
        }
      }
    }
    retirePrevious?.();
  };
  const running = run();
  return async () => {
    controller.abort();
    await running;
    await Promise.allSettled(pending);
  };
};

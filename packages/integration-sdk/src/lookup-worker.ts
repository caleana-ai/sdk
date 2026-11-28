import { integrationPost } from "./integration-connection.js";
import type {
  Invocation,
  InvocationReply,
} from "@caleana-ai/integration-protocol/transport";
import { z } from "zod";
import type { ClientCredentials } from "./credentials.js";
import {
  lookupWorkerRequestSchema,
  validateLookupDeclaration,
  validateLookupReply,
  type LookupSourceDeclaration,
  type LookupIntent,
  type LookupReply,
} from "@caleana-ai/integration-protocol/lookup";

export type LookupSourceHandler = {
  declaration: LookupSourceDeclaration;
  handle: (intent: LookupIntent, signal: AbortSignal) => Promise<LookupReply>;
};

const withinDeadline = async <T>(
  work: Promise<T>,
  signal: AbortSignal,
): Promise<T> => {
  signal.throwIfAborted();
  let onAbort: () => void = () => {};
  try {
    return await Promise.race([
      work,
      new Promise<never>((_resolve, reject) => {
        onAbort = () => reject(signal.reason);
        signal.addEventListener("abort", onAbort, { once: true });
      }),
    ]);
  } finally {
    signal.removeEventListener("abort", onAbort);
  }
};

export const createLookupHandler = (
  options: ClientCredentials & {
    apiUrl: string;
    integrationId: string;
    sources: readonly LookupSourceHandler[];
    onError: (error: unknown) => void;
    fetcher?: typeof fetch;
  },
) => {
  const handlers = new Map(
    options.sources.map((source) => {
      const declaration = validateLookupDeclaration(source.declaration);
      return [`${declaration.key}:${declaration.version}`, source] as const;
    }),
  );
  return async (
    invocation: Invocation,
    signal: AbortSignal,
  ): Promise<InvocationReply> => {
    const result = z
      .object({ request: lookupWorkerRequestSchema })
      .parse(
        await integrationPost(
          options,
          "integration-lookups/claim",
          { id: invocation.id, integrationId: options.integrationId },
          signal,
        ),
      );
    const claim = result.request;
    if (
      claim.id !== invocation.id ||
      claim.intent.source.workspaceIntegrationId !== options.integrationId
    )
      throw new Error("Invalid lookup binding");
    const source = handlers.get(
      `${claim.intent.source.sourceKey}:${claim.intent.source.version}`,
    );
    let accepted: Promise<LookupReply> | undefined;
    try {
      let reply: LookupReply;
      try {
        if (source) {
          accepted = Promise.resolve().then(() => {
            signal.throwIfAborted();
            return source.handle(claim.intent, signal);
          });
          reply = validateLookupReply({
            declaration: source.declaration,
            intent: claim.intent,
            input: await withinDeadline(accepted, signal),
          });
        } else reply = { status: "failed", error: { code: "unavailable" } };
      } catch (error) {
        options.onError(error);
        reply = { status: "failed", error: { code: "unavailable" } };
      }
      signal.throwIfAborted();
      await integrationPost(
        options,
        "integration-lookups/complete",
        { id: claim.id, claimToken: claim.claimToken, reply },
        signal,
      );
      return { id: invocation.id, outcome: "succeeded" };
    } finally {
      await accepted?.then(
        () => {},
        () => {},
      );
    }
  };
};

export type { LookupSourceDeclaration, LookupIntent, LookupReply };

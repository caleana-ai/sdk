import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import type {
  connect,
  NatsConnection,
  Msg,
  MsgCallback,
} from "@nats-io/transport-node";
import { startIntegrationConnection } from "./integration-connection.js";
import { createLookupHandler } from "./lookup-worker.js";
import {
  encode,
  decode,
  replyPrefix,
} from "@caleana-ai/integration-protocol/transport";

const deferred = <T>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
};
const workspaceId = randomUUID(),
  integrationId = randomUUID();
const fixture = (expiresIn = 900) => {
  const errors: unknown[] = [];
  return {
    apiUrl: "https://fixture.invalid",
    apiKey: "api_fixture",
    integrationId,
    eventTypes: [] as const,
    onError: (error: unknown) => {
      errors.push(error);
    },
    errors,
    fetcher: (async () =>
      Response.json({
        workspaceId,
        integrationId,
        servers: ["tls://localhost:4222"],
        jwt: "fixture",
        expiresAt: Math.floor(Date.now() / 1000) + expiresIn,
      })) as typeof fetch,
    handleEvent: async (request: { id: string }) => ({
      id: request.id,
      outcome: "succeeded" as const,
    }),
  };
};
const connection = (flush = async () => {}) => {
  const closed = deferred<void>();
  let callback: MsgCallback<Msg> | undefined;
  const state = { subscribed: false, closed: false };
  const nc = {
    subscribe: (_subject: string, options: { callback: MsgCallback<Msg> }) => {
      callback = options.callback;
      state.subscribed = true;
      return {
        unsubscribe: () => {
          state.subscribed = false;
        },
      };
    },
    flush,
    closed: () => closed.promise,
    close: async () => {
      state.closed = true;
      closed.resolve();
    },
  } as unknown as NatsConnection;
  return { nc, state, deliver: (message: Msg) => callback!(null, message) };
};

test("stop during connection establishment closes the eventual connection", async () => {
  const dialing = deferred<NatsConnection>(),
    started = deferred<void>();
  const opened = connection();
  const stop = startIntegrationConnection(fixture(), (async () => {
    started.resolve();
    return dialing.promise;
  }) as typeof connect);
  await started.promise;
  const stopped = stop();
  dialing.resolve(opened.nc);
  await stopped;
  assert.equal(opened.state.closed, true);
  assert.equal(opened.state.subscribed, false);
});

test("renewal retains old admission until replacement subscriptions are flushed", async () => {
  const replacementReady = deferred<void>(),
    replacementDialed = deferred<void>();
  const first = connection(),
    second = connection(() => replacementReady.promise);
  let calls = 0;
  const stop = startIntegrationConnection(fixture(1), (async () => {
    if (++calls === 1) return first.nc;
    replacementDialed.resolve();
    return second.nc;
  }) as typeof connect);
  try {
    await replacementDialed.promise;
    assert.equal(first.state.subscribed, true);
    replacementReady.resolve();
    await delay(10);
    assert.equal(second.state.subscribed, true);
    assert.equal(first.state.subscribed, false);
    assert.equal(first.state.closed, true);
  } finally {
    replacementReady.resolve();
    await stop();
  }
  assert.equal(second.state.closed, true);
});

test("stop cancels and joins a cooperative accepted callback", async () => {
  const ready = deferred<void>(),
    called = deferred<void>();
  const opened = connection(async () => {
    ready.resolve();
  });
  const stop = startIntegrationConnection(
    {
      ...fixture(),
      handleEvent: async (_request, signal) => {
        called.resolve();
        return new Promise((_resolve, reject) => {
          signal.addEventListener("abort", () => reject(signal.reason), {
            once: true,
          });
        });
      },
    },
    (async () => opened.nc) as typeof connect,
  );
  await ready.promise;
  let replies = 0;
  opened.deliver({
    data: encode({
      id: randomUUID(),
      workspaceId,
      integrationId,
      deadline: Date.now() + 10_000,
    }),
    reply: `${replyPrefix(workspaceId, integrationId)}.correlation`,
    respond: () => {
      replies++;
      return true;
    },
  } as unknown as Msg);
  await called.promise;
  await stop();
  assert.equal(replies, 0);
  assert.equal(opened.state.closed, true);
});

test("preparation runs once before credentials and does not imply event registration", async () => {
  const ready = deferred<void>(),
    opened = connection(async () => {
      ready.resolve();
    });
  const calls: string[] = [];
  const options = fixture();
  const stop = startIntegrationConnection(
    {
      ...options,
      eventTypes: ["session-created"],
      prepare: async (signal) => {
        signal.throwIfAborted();
        calls.push("prepare");
      },
      fetcher: (async (url, init) => {
        calls.push(new URL(String(url)).pathname);
        return options.fetcher(url, init);
      }) as typeof fetch,
    },
    (async () => {
      calls.push("connect");
      return opened.nc;
    }) as typeof connect,
  );
  try {
    await ready.promise;
    assert.deepEqual(calls, [
      "prepare",
      "/integration-transport/credentials",
      "connect",
    ]);
  } finally {
    await stop();
  }
});

test("stop cancels hung preparation before creating credentials or a connection", async () => {
  const started = deferred<void>();
  let dialed = 0,
    fetched = 0;
  const stop = startIntegrationConnection(
    {
      ...fixture(),
      prepare: async () => {
        started.resolve();
        await new Promise(() => {});
      },
      fetcher: (async () => {
        fetched++;
        throw new Error("Unexpected credential request");
      }) as typeof fetch,
    },
    (async () => {
      dialed++;
      throw new Error("Unexpected connection");
    }) as typeof connect,
  );
  await started.promise;
  await stop();
  assert.equal(dialed, 0);
  assert.equal(fetched, 0);
});

test("stop joins an accepted handler after abort without publishing a late reply", async () => {
  const ready = deferred<void>(),
    called = deferred<void>(),
    release = deferred<void>();
  const opened = connection(async () => {
    ready.resolve();
  });
  let replies = 0,
    stopped = false;
  const stop = startIntegrationConnection(
    {
      ...fixture(),
      handleEvent: async (request) => {
        called.resolve();
        await release.promise;
        return { id: request.id, outcome: "succeeded" };
      },
    },
    (async () => opened.nc) as typeof connect,
  );
  try {
    await ready.promise;
    opened.deliver({
      data: encode({
        id: randomUUID(),
        workspaceId,
        integrationId,
        deadline: Date.now() + 10_000,
      }),
      reply: `${replyPrefix(workspaceId, integrationId)}.correlation`,
      respond: () => {
        replies++;
        return true;
      },
    } as unknown as Msg);
    await called.promise;
    const closing = stop().then(() => {
      stopped = true;
    });
    await delay(10);
    assert.equal(stopped, false);
    release.resolve();
    await closing;
    assert.equal(replies, 0);
  } finally {
    release.resolve();
    await stop();
  }
});

test("expired physical handlers retain bounded admission capacity until they settle", async () => {
  const ready = deferred<void>(),
    expired = deferred<void>(),
    release = deferred<void>();
  const opened = connection(async () => {
    ready.resolve();
  });
  const options = fixture();
  let calls = 0,
    stopped = false;
  const stop = startIntegrationConnection(
    {
      ...options,
      onError: (error) => {
        options.onError(error);
        if (options.errors.length === 8) expired.resolve();
      },
      handleEvent: async (request) => {
        calls++;
        await release.promise;
        return { id: request.id, outcome: "succeeded" };
      },
    },
    (async () => opened.nc) as typeof connect,
  );
  const replies: unknown[] = [];
  const deliver = (id: string, deadline: number) =>
    opened.deliver({
      data: encode({ id, workspaceId, integrationId, deadline }),
      reply: `${replyPrefix(workspaceId, integrationId)}.correlation`,
      respond: (data: Uint8Array) => {
        replies.push(decode(data));
        return true;
      },
    } as unknown as Msg);
  try {
    await ready.promise;
    for (let index = 0; index < 8; index++)
      deliver(randomUUID(), Date.now() + 40);
    await expired.promise;
    assert.equal(calls, 8);
    const overflowId = randomUUID();
    deliver(overflowId, Date.now() + 10_000);
    assert.deepEqual(replies, [{ id: overflowId, outcome: "failed" }]);
    assert.equal(calls, 8);
    const closing = stop().then(() => {
      stopped = true;
    });
    await delay(10);
    assert.equal(stopped, false);
    release.resolve();
    await closing;
    assert.equal(replies.length, 1);
  } finally {
    release.resolve();
    await stop();
  }
});

test("late accepted-handler rejection is joined without a late reply or duplicate error", async () => {
  const ready = deferred<void>(),
    expired = deferred<void>();
  let rejectPhysical!: (error: Error) => void;
  const physical = new Promise<never>((_resolve, reject) => {
    rejectPhysical = reject;
  });
  const opened = connection(async () => {
    ready.resolve();
  });
  const options = fixture();
  let replies = 0;
  const stop = startIntegrationConnection(
    {
      ...options,
      onError: (error) => {
        options.onError(error);
        expired.resolve();
      },
      handleEvent: async () => physical,
    },
    (async () => opened.nc) as typeof connect,
  );
  try {
    await ready.promise;
    opened.deliver({
      data: encode({
        id: randomUUID(),
        workspaceId,
        integrationId,
        deadline: Date.now() + 40,
      }),
      reply: `${replyPrefix(workspaceId, integrationId)}.correlation`,
      respond: () => {
        replies++;
        return true;
      },
    } as unknown as Msg);
    await expired.promise;
    const closing = stop();
    rejectPhysical(new Error("Late provider failure"));
    await closing;
    assert.equal(options.errors.length, 1);
    assert.equal(replies, 0);
  } finally {
    rejectPhysical(new Error("Fixture teardown"));
    await stop();
  }
});

test("stop joins the actual lookup provider through its nested deadline observer", async () => {
  const ready = deferred<void>(),
    called = deferred<void>(),
    release = deferred<void>();
  const opened = connection(async () => {
    ready.resolve();
  });
  const id = randomUUID();
  let completions = 0,
    replies = 0,
    stopped = false,
    providerSettled = false;
  const lookup = createLookupHandler({
    apiUrl: "https://fixture.invalid",
    apiKey: "api_fixture",
    integrationId,
    sources: [
      {
        declaration: {
          key: "offices",
          version: "1",
          protocolVersion: 1,
          label: "Offices",
          valueSchema: { type: "string" },
          search: { emptyQuery: false, minQueryLength: 2, pagination: false },
          resolve: false,
        },
        handle: async () => {
          called.resolve();
          await release.promise;
          providerSettled = true;
          return { status: "search", options: [] };
        },
      },
    ],
    onError: () => {},
    fetcher: async (url) => {
      if (String(url).endsWith("/complete")) {
        completions++;
        return Response.json({ ok: true });
      }
      assert.equal(
        String(url),
        "https://fixture.invalid/integration-lookups/claim",
      );
      return Response.json({
        request: {
          id,
          claimToken: randomUUID(),
          expiresAt: new Date(Date.now() + 10_000).toISOString(),
          intent: {
            operation: "search",
            source: {
              workspaceIntegrationId: integrationId,
              sourceKey: "offices",
              version: "1",
            },
            query: "north",
            pageSize: 20,
          },
        },
      });
    },
  });
  const stop = startIntegrationConnection(
    { ...fixture(), handleEvent: undefined, handleLookup: lookup },
    (async () => opened.nc) as typeof connect,
  );
  try {
    await ready.promise;
    opened.deliver({
      data: encode({
        id,
        workspaceId,
        integrationId,
        deadline: Date.now() + 10_000,
      }),
      reply: `${replyPrefix(workspaceId, integrationId)}.correlation`,
      respond: () => {
        replies++;
        return true;
      },
    } as unknown as Msg);
    await called.promise;
    const closing = stop().then(() => {
      stopped = true;
    });
    await delay(10);
    assert.equal(stopped, false);
    release.resolve();
    await closing;
    assert.equal(providerSettled, true);
    assert.equal(completions, 0);
    assert.equal(replies, 0);
  } finally {
    release.resolve();
    await stop();
  }
});

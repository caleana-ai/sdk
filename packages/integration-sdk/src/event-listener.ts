import {
  startIntegrationConnection,
  integrationPost,
  type IntegrationConnectionOptions,
} from "./integration-connection.js";
import { createLookupHandler } from "./lookup-worker.js";
import { integrationEventTypeSchema } from "@caleana-ai/integration-protocol/transport";
import { EventEmitter } from "events";
import type { GraphQLClient } from "graphql-request";
import { z } from "zod";
import type { ClientCredentials } from "./credentials.js";
import {
  FETCH_COLLECTION_BY_ID_QUERY,
  FETCH_SESSION_BY_ID_QUERY,
} from "./operations.js";
import { Session } from "./session.js";
import type { Writeback } from "./writeback.js";
import {
  claimDeliveryDispatch,
  deliveryReceiptSchema,
} from "./delivery-dispatch.js";
import { toSessionData } from "./session-data.js";
import { integrationEventTypes } from "./types.js";
import type { IntegrationEventType } from "./types.js";
import type { CollectionInvocation, EventListenerConfig } from "./types.js";
import type {
  FetchCollectionByIdQuery,
  FetchCollectionByIdQueryVariables,
  FetchSessionByIdQuery,
  FetchSessionByIdQueryVariables,
} from "./types/generated.js";

const pushedEventSchema = z
  .object({ type: integrationEventTypeSchema, resourceId: z.string().uuid() })
  .passthrough();
const collectionEventSchema = pushedEventSchema.extend({
  sessionId: z.string().uuid(),
  collectionId: z.string().uuid(),
  createdAt: z.string(),
});

export interface EventListenerEvents {
  "session-created": (session: Session) => void;
  "data-update-requested": (session: Session) => void;
  "collection-invoked": (
    session: Session,
    invocation: CollectionInvocation,
  ) => void;
  "document-writeback-requested": (
    owner: { id: string; workspaceId: string; kind: "subject" | "session" },
    writeback: Writeback,
  ) => void;
  error: (error: Error) => void;
}

export declare interface EventListener {
  on<E extends keyof EventListenerEvents>(
    event: E,
    listener: EventListenerEvents[E],
  ): this;
  emit<E extends keyof EventListenerEvents>(
    event: E,
    ...args: Parameters<EventListenerEvents[E]>
  ): boolean;
}

export class EventListener extends EventEmitter {
  private graphqlClient: GraphQLClient;
  private readonly eventTypes: ReadonlySet<IntegrationEventType>;
  private stopConnection: (() => Promise<void>) | undefined;

  constructor(
    graphqlClient: GraphQLClient,
    private readonly transport: { apiUrl: string } & ClientCredentials,
    private readonly config: EventListenerConfig,
    private readonly connect: typeof startIntegrationConnection,
    private readonly prepare: NonNullable<
      IntegrationConnectionOptions["prepare"]
    >,
  ) {
    super();
    if (
      (config.eventTypes ?? []).some(
        (event) => !integrationEventTypes.includes(event),
      )
    )
      throw new Error("Unknown integration event type");
    this.graphqlClient = graphqlClient;
    this.eventTypes = new Set(config.eventTypes ?? integrationEventTypes);
  }

  start(): void {
    if (this.stopConnection) return;
    const options = {
      ...this.transport,
      integrationId: this.config.integrationId,
      sources: this.config.sources ?? [],
      onError: (error: unknown) =>
        this.emit(
          "error",
          error instanceof Error ? error : new Error("Integration failed"),
        ),
    };
    this.stopConnection = this.connect({
      ...options,
      prepare: this.prepare,
      eventTypes: [...this.eventTypes],
      ...(options.sources.length
        ? { handleLookup: createLookupHandler(options) }
        : {}),
      handleEvent: async (invocation, signal) => {
        const event = pushedEventSchema.parse(
          await integrationPost(
            options,
            "integration-transport/accept",
            { id: invocation.id, integrationId: this.config.integrationId },
            signal,
          ),
        );
        signal.throwIfAborted();
        if (!this.eventTypes.has(event.type))
          throw new Error("Unregistered event");
        if (event.type === "writeback-requested") {
          const claim = deliveryReceiptSchema.parse(event);
          const { owner, writeback } = await claimDeliveryDispatch(
            this.graphqlClient,
            this.config.integrationId,
            claim,
            signal,
          );
          if (owner.workspaceId !== invocation.workspaceId)
            throw new Error("Invalid delivery workspace");
          await Promise.all(
            this.listeners("document-writeback-requested").map(
              async (listener) => {
                signal.throwIfAborted();
                await listener(owner, writeback);
              },
            ),
          );
        } else {
          const sessionId =
            event.type === "collection-invoked"
              ? collectionEventSchema.parse(event).sessionId
              : event.resourceId;
          const result =
            await this.graphqlClient.request<FetchSessionByIdQuery>({
              document: FETCH_SESSION_BY_ID_QUERY,
              variables: {
                id: sessionId,
              } satisfies FetchSessionByIdQueryVariables,
              signal,
            });
          signal.throwIfAborted();
          if (!result.workspaceSession) throw new Error("Session unavailable");
          const data = toSessionData(result.workspaceSession);
          if (data.workspaceId !== invocation.workspaceId)
            throw new Error("Invalid session workspace");
          const session = new Session(this.graphqlClient, data);
          if (event.type === "collection-invoked") {
            const collectionEvent = collectionEventSchema.parse(event);
            const result =
              await this.graphqlClient.request<FetchCollectionByIdQuery>({
                document: FETCH_COLLECTION_BY_ID_QUERY,
                variables: {
                  id: collectionEvent.collectionId,
                } satisfies FetchCollectionByIdQueryVariables,
                signal,
              });
            signal.throwIfAborted();
            const collection = result.workspaceCollection;
            await Promise.all(
              this.listeners("collection-invoked").map(async (listener) => {
                signal.throwIfAborted();
                await listener(session, {
                  invocationId: event.resourceId,
                  workspaceSessionId: sessionId,
                  collectionId: collectionEvent.collectionId,
                  createdAt: collectionEvent.createdAt,
                  collection: collection
                    ? {
                        id: collection.id,
                        name: collection.name,
                        description: collection.description ?? null,
                        contextHints: collection.contextHints.filter(
                          (hint): hint is string => typeof hint === "string",
                        ),
                      }
                    : null,
                });
              }),
            );
          } else {
            await Promise.all(
              this.listeners(event.type).map(async (listener) => {
                signal.throwIfAborted();
                await listener(session);
              }),
            );
          }
        }
        return { id: invocation.id, outcome: "succeeded" };
      },
    });
  }

  async stop(): Promise<void> {
    const stop = this.stopConnection;
    this.stopConnection = undefined;
    await stop?.();
  }

  async destroy(): Promise<void> {
    await this.stop();
    this.removeAllListeners();
  }
}

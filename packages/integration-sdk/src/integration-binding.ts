import type { DocumentDeliveryCompletionStatus } from "@caleana-ai/integration-protocol/document";
import { setTimeout as delay } from "node:timers/promises";
import type { GraphQLClient } from "graphql-request";
import { z } from "zod";
import type { IntegrationManifest } from "@caleana-ai/integration-protocol/manifest";
import {
  integrationConnectSchema,
  integrationRegisterSchema,
  declaredIntegrationEventTypes,
  type IntegrationConnect,
  type IntegrationRegister,
  type IntegrationRegistration,
} from "@caleana-ai/integration-protocol/registration";
import {
  integrationBindingDescriptorSchema,
  validateIntegrationAuthorityReceipt,
  integrationAuthorityRequestSchema,
  type IntegrationBindingDescriptor,
  type IntegrationAuthorityRequest,
  type IntegrationOperation,
} from "@caleana-ai/integration-protocol/binding";
import {
  integrationSettingsReadSchema,
  integrationSettingsSnapshotSchema,
  integrationSettingsUpdateSchema,
  type IntegrationSettingsRead,
  type IntegrationSettingsUpdate,
  type IntegrationHostConfig,
} from "@caleana-ai/integration-protocol/settings";
import { canonicalLookupJson } from "@caleana-ai/integration-protocol/lookup";
import { EventListener, type EventListenerEvents } from "./event-listener.js";
import {
  startIntegrationConnection,
  withinDeadline,
} from "./integration-connection.js";
import {
  claimDeliveryDispatch,
  type DeliveryReceipt,
} from "./delivery-dispatch.js";
import type { LookupSourceHandler } from "./lookup-worker.js";
import type { ClientCredentials } from "./credentials.js";
import type { Writeback } from "./writeback.js";

/** A narrow authenticated command port; generated GraphQL projections implement it. */
export interface IntegrationBindingCommands {
  describe(integrationId: string, signal: AbortSignal): Promise<unknown>;
  connect(packet: IntegrationConnect, signal: AbortSignal): Promise<unknown>;
  register(packet: IntegrationRegister, signal: AbortSignal): Promise<unknown>;
  settings(integrationId: string, signal: AbortSignal): Promise<unknown>;
  setSettings(
    packet: IntegrationSettingsUpdate,
    signal: AbortSignal,
  ): Promise<unknown>;
  verify(
    packet: IntegrationAuthorityRequest,
    signal: AbortSignal,
  ): Promise<unknown>;
  heartbeat(integrationId: string, signal: AbortSignal): Promise<unknown>;
}
export type IntegrationBindingRequestOptions = {
  signal?: AbortSignal;
  timeoutMs?: number;
};
export type IntegrationBindingConnectOptions =
  IntegrationBindingRequestOptions & {
    registration: IntegrationRegistration;
    expectedRevision?: string | null;
  };
export type IntegrationBindingRegisterOptions =
  IntegrationBindingRequestOptions & { expectedRevision?: string | null };
export type IntegrationBindingWatchOptions =
  IntegrationBindingRequestOptions & {
    signal: AbortSignal;
    pollIntervalMs?: number;
  };
export type IntegrationBindingListenOptions =
  IntegrationBindingRequestOptions & {
    events?: Partial<
      Pick<
        EventListenerEvents,
        "session-created" | "data-update-requested" | "collection-invoked"
      >
    >;
    sources?: readonly LookupSourceHandler[];
    onError: (error: Error) => void;
  };
type DeliveryHandler = EventListenerEvents["document-writeback-requested"];

/** Workspace binding identity and lifetime, never a cached authorization grant. */
export class IntegrationBinding {
  readonly id: string;
  private readonly lifetime = new AbortController();
  private workspaceId: string | undefined;
  private installationId: string | undefined;
  private starting = false;
  private stopListening: (() => Promise<void>) | undefined;
  private closing: Promise<void> | undefined;
  private readonly deliveryHandlers = new Set<DeliveryHandler>();

  constructor(
    id: string,
    private readonly commands: IntegrationBindingCommands,
    private readonly graphqlClient: GraphQLClient,
    private readonly transport: { apiUrl: string } & ClientCredentials,
    private readonly connection = startIntegrationConnection,
    private readonly onClose?: () => void,
  ) {
    this.id = z.string().uuid().parse(id);
  }

  private requireOpen() {
    this.lifetime.signal.throwIfAborted();
  }

  private async request<Value>(
    options: IntegrationBindingRequestOptions,
    run: (signal: AbortSignal) => Promise<Value>,
  ): Promise<Value> {
    this.requireOpen();
    const timeout = options.timeoutMs ?? 10_000;
    if (!Number.isInteger(timeout) || timeout < 1 || timeout > 60_000)
      throw new Error(
        "Request timeout must be between 1 and 60000 milliseconds",
      );
    const signal = AbortSignal.any([
      this.lifetime.signal,
      ...(options.signal ? [options.signal] : []),
      AbortSignal.timeout(timeout),
    ]);
    signal.throwIfAborted();
    const result = await withinDeadline(run(signal), signal);
    signal.throwIfAborted();
    return result;
  }

  private checkWorkspace(workspaceId: string) {
    if (this.workspaceId && this.workspaceId !== workspaceId)
      throw new Error("Integration workspace changed");
    this.workspaceId = workspaceId;
  }

  private descriptor(input: unknown): IntegrationBindingDescriptor {
    const descriptor = integrationBindingDescriptorSchema.parse(input);
    if (descriptor.integrationId !== this.id)
      throw new Error("Integration binding mismatch");
    this.checkWorkspace(descriptor.workspaceId);
    if (
      this.installationId &&
      descriptor.installationId !== this.installationId
    )
      throw new Error("Integration installation changed");
    this.installationId = descriptor.installationId;
    return descriptor;
  }

  async describe(options: IntegrationBindingRequestOptions = {}) {
    return this.descriptor(
      await this.request(options, (signal) =>
        this.commands.describe(this.id, signal),
      ),
    );
  }

  async connect(
    manifest: IntegrationManifest,
    options: IntegrationBindingConnectOptions,
  ) {
    const packet = integrationConnectSchema.parse({
      integrationId: this.id,
      expectedRevision: options.expectedRevision ?? null,
      manifest,
      registration: options.registration,
    });
    return this.descriptor(
      await this.request(options, (signal) =>
        this.commands.connect(packet, signal),
      ),
    );
  }

  async register(
    registration: IntegrationRegistration,
    options: IntegrationBindingRegisterOptions = {},
  ) {
    const packet = integrationRegisterSchema.parse({
      integrationId: this.id,
      expectedRevision: options.expectedRevision ?? null,
      registration,
    });
    return this.descriptor(
      await this.request(options, (signal) =>
        this.commands.register(packet, signal),
      ),
    );
  }

  readonly settings = {
    get: async (
      options: IntegrationBindingRequestOptions = {},
    ): Promise<IntegrationSettingsRead> => {
      const read = integrationSettingsReadSchema.parse(
        await this.request(options, (signal) =>
          this.commands.settings(this.id, signal),
        ),
      );
      if (read.status === "available") {
        if (read.settings.integrationId !== this.id)
          throw new Error("Integration settings binding mismatch");
        this.checkWorkspace(read.settings.workspaceId);
      }
      return read;
    },
    set: async (
      hostConfig: IntegrationHostConfig,
      options: IntegrationBindingRequestOptions & { expectedRevision: string },
    ) => {
      const packet = integrationSettingsUpdateSchema.parse({
        integrationId: this.id,
        expectedRevision: options.expectedRevision,
        hostConfig,
      });
      const settings = integrationSettingsSnapshotSchema.parse(
        await this.request(options, (signal) =>
          this.commands.setSettings(packet, signal),
        ),
      );
      if (settings.integrationId !== this.id)
        throw new Error("Integration settings binding mismatch");
      this.checkWorkspace(settings.workspaceId);
      return settings;
    },
    watch: (
      options: IntegrationBindingWatchOptions,
    ): AsyncIterableIterator<IntegrationSettingsRead> => {
      const controller = new AbortController();
      const iterator = this.watchSettings({
        ...options,
        signal: AbortSignal.any([options.signal, controller.signal]),
      });
      return {
        next: () => iterator.next(),
        return: async () => {
          controller.abort();
          return iterator.return(undefined);
        },
        [Symbol.asyncIterator]() {
          return this;
        },
      };
    },
  };

  private async *watchSettings(
    options: IntegrationBindingWatchOptions,
  ): AsyncGenerator<IntegrationSettingsRead> {
    const interval = options.pollIntervalMs ?? 30_000;
    if (!Number.isInteger(interval) || interval < 1_000 || interval > 300_000)
      throw new Error(
        "Watch interval must be between 1000 and 300000 milliseconds",
      );
    const signal = AbortSignal.any([this.lifetime.signal, options.signal]);
    let previous: string | undefined;
    while (!signal.aborted) {
      try {
        const read = await this.settings.get({ ...options, signal });
        signal.throwIfAborted();
        const identity = canonicalLookupJson(read);
        if (identity !== previous) {
          previous = identity;
          yield read;
        }
        await delay(interval, undefined, { signal });
      } catch (error) {
        if (signal.aborted) return;
        throw error;
      }
    }
  }

  readonly authority = {
    verify: async (
      operation: IntegrationOperation,
      options: IntegrationBindingRequestOptions = {},
    ) => {
      const packet = integrationAuthorityRequestSchema.parse({
        integrationId: this.id,
        operation,
      });
      if (!this.installationId) await this.describe(options);
      return validateIntegrationAuthorityReceipt(
        await this.request(options, (signal) =>
          this.commands.verify(packet, signal),
        ),
        {
          integrationId: this.id,
          workspaceId: this.workspaceId!,
          installationId: this.installationId!,
          operation: packet.operation,
        },
      );
    },
  };

  async heartbeat(options: IntegrationBindingRequestOptions = {}) {
    return this.descriptor(
      await this.request(options, (signal) =>
        this.commands.heartbeat(this.id, signal),
      ),
    );
  }

  readonly deliveries = {
    claim: async (
      receipt: DeliveryReceipt,
      options: IntegrationBindingRequestOptions = {},
    ) => {
      const dispatch = await this.request(options, (signal) =>
        claimDeliveryDispatch(this.graphqlClient, this.id, receipt, signal),
      );
      this.checkWorkspace(dispatch.owner.workspaceId);
      return dispatch.writeback;
    },
    beginSubmission: async (
      claim: Writeback,
      state: Record<string, unknown>,
      options: IntegrationBindingRequestOptions = {},
    ) => {
      this.checkDelivery(claim);
      await this.request(options, (signal) =>
        claim.beginSubmission(state, { signal }),
      );
    },
    complete: async (
      claim: Writeback,
      status: DocumentDeliveryCompletionStatus,
      consumerMetadata?: Record<string, unknown>,
      options: IntegrationBindingRequestOptions = {},
    ) => {
      this.checkDelivery(claim);
      await this.request(options, (signal) => {
        switch (status) {
          case "succeeded":
            return claim.markSuccess(consumerMetadata, { signal });
          case "failed":
            return claim.markFailed(consumerMetadata, { signal });
          case "indeterminate":
            return claim.markIndeterminate(consumerMetadata, { signal });
          default:
            throw new Error("Invalid delivery completion status");
        }
      });
    },
    onRequested: (handler: DeliveryHandler) => {
      this.requireOpen();
      this.deliveryHandlers.add(handler);
      return () => {
        this.deliveryHandlers.delete(handler);
      };
    },
  };

  private checkDelivery(claim: Writeback) {
    this.requireOpen();
    if (claim.workspaceIntegrationId !== this.id)
      throw new Error("Integration delivery binding mismatch");
    this.checkWorkspace(claim.integration.workspaceId);
  }

  async listen(
    options: IntegrationBindingListenOptions,
  ): Promise<() => Promise<void>> {
    this.requireOpen();
    if (this.starting || this.stopListening)
      throw new Error("Integration is already listening");
    this.starting = true;
    try {
      const descriptor = await this.describe(options);
      if (!descriptor.manifest || descriptor.registration === null)
        throw new Error("Integration is unregistered");
      const manifest = descriptor.manifest;
      const eventTypes = declaredIntegrationEventTypes(
        manifest,
        descriptor.registration,
      );
      const sources = options.sources ?? [];
      const declarations = sources.map((source) => source.declaration);
      if (
        new Set(declarations.map((source) => `${source.key}:${source.version}`))
          .size !== sources.length ||
        canonicalLookupJson(
          [...declarations].sort((a, b) =>
            `${a.key}:${a.version}`.localeCompare(`${b.key}:${b.version}`),
          ),
        ) !==
          canonicalLookupJson(
            [...descriptor.registration.lookupSources].sort((a, b) =>
              `${a.key}:${a.version}`.localeCompare(`${b.key}:${b.version}`),
            ),
          )
      )
        throw new Error("Lookup handlers do not match registered sources");
      for (const source of sources)
        if (typeof source.handle !== "function")
          throw new Error("Invalid lookup handler");
      for (const event of eventTypes) {
        if (event === "writeback-requested") {
          if (!this.deliveryHandlers.size)
            throw new Error(
              "Registered destinations require a delivery handler",
            );
        } else if (!options.events?.[event])
          throw new Error("Registered source event requires a handler");
      }
      if (!eventTypes.length && !sources.length) return async () => {};
      const expected = canonicalLookupJson({
        manifest,
        registration: descriptor.registration,
      });
      const prepare = async (signal: AbortSignal) => {
        const current = await this.describe({ ...options, signal });
        if (
          canonicalLookupJson({
            manifest: current.manifest,
            registration: current.registration,
          }) !== expected
        )
          throw new Error("Integration registration changed before listening");
        const settings = await this.settings.get({ ...options, signal });
        if (settings.status !== "available")
          throw new Error(`Integration settings are ${settings.status}`);
      };
      const listener = new EventListener(
        this.graphqlClient,
        this.transport,
        { integrationId: this.id, eventTypes, sources },
        this.connection,
        prepare,
      );
      for (const event of [
        "session-created",
        "data-update-requested",
        "collection-invoked",
      ] as const) {
        const handler = options.events?.[event];
        if (handler) listener.on(event, handler);
      }
      listener.on("document-writeback-requested", async (owner, claim) => {
        this.checkWorkspace(owner.workspaceId);
        const handlers = [...this.deliveryHandlers];
        if (!handlers.length)
          throw new Error("Delivery handler is unavailable");
        await Promise.all(
          handlers.map(async (handler) => {
            this.requireOpen();
            await handler(owner, claim);
          }),
        );
      });
      listener.on("error", options.onError);
      const signal = AbortSignal.any([
        this.lifetime.signal,
        ...(options.signal ? [options.signal] : []),
      ]);
      let stopping: Promise<void> | undefined;
      const stop = () => {
        if (!stopping)
          stopping = listener.destroy().finally(() => {
            signal.removeEventListener("abort", aborted);
            if (this.stopListening === stop) this.stopListening = undefined;
          });
        return stopping;
      };
      const aborted = () => {
        void stop().catch(options.onError);
      };
      signal.throwIfAborted();
      this.stopListening = stop;
      signal.addEventListener("abort", aborted, { once: true });
      try {
        listener.start();
      } catch (error) {
        await stop();
        throw error;
      }
      return stop;
    } finally {
      this.starting = false;
    }
  }

  close(): Promise<void> {
    if (this.closing) return this.closing;
    this.lifetime.abort();
    this.closing = (async () => {
      try {
        await this.stopListening?.();
      } finally {
        this.deliveryHandlers.clear();
        this.onClose?.();
      }
    })();
    return this.closing;
  }
}

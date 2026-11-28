import {
  authorizeWorkflowRun,
  type WorkflowRunAuthorityInput,
} from "./workflow-authority.js";
import { z } from "zod";
import { IntegrationBinding } from "./integration-binding.js";
import { createIntegrationBindingCommands } from "./binding-commands.js";
import { createGraphQLClient } from "./graphql-client.js";
import type { CaleanaClientConfig } from "./types.js";
import { Workspaces } from "./workspaces.js";
import { DocumentApi } from "./document-api.js";
import { DurableResources } from "./durable-resources.js";
import { Sessions } from "./sessions.js";
import type { GraphQLClient } from "graphql-request";
import {
  clientCredentialsSchema,
  resolveCredential,
  type ClientCredentials,
} from "./credentials.js";

const DEFAULT_API_URL = "https://api.caleana.ai/graphql";

export class CaleanaClient {
  private graphqlClient: GraphQLClient;
  private readonly integrationBindings = new Map<string, IntegrationBinding>();
  private readonly transport: { apiUrl: string } & ClientCredentials;
  readonly workspaces: Workspaces;
  readonly documents: DocumentApi;
  readonly durableResources: DurableResources;
  readonly sessions: Sessions;

  constructor({ apiUrl = DEFAULT_API_URL, ...input }: CaleanaClientConfig) {
    const credentials = clientCredentialsSchema.parse(input);
    const accessToken = resolveCredential(credentials);
    this.transport = { apiUrl, ...credentials };
    this.graphqlClient = createGraphQLClient({
      apiUrl,
      ...credentials,
    });
    this.workspaces = new Workspaces(this.graphqlClient);
    this.documents = new DocumentApi(
      apiUrl.replace(/\/graphql\/?$/, ""),
      accessToken,
    );
    this.durableResources = new DurableResources(this.graphqlClient);
    this.sessions = new Sessions(this.graphqlClient);
  }

  integration(id: string): IntegrationBinding {
    const bindingId = z.string().uuid().parse(id);
    const existing = this.integrationBindings.get(bindingId);
    if (existing) return existing;
    const binding = new IntegrationBinding(
      bindingId,
      createIntegrationBindingCommands(this.graphqlClient),
      this.graphqlClient,
      this.transport,
      undefined,
      () => {
        if (this.integrationBindings.get(bindingId) === binding)
          this.integrationBindings.delete(bindingId);
      },
    );
    this.integrationBindings.set(bindingId, binding);
    return binding;
  }

  /** Actor/environment workflow authority is separate from integration binding authority. */
  authorizeWorkflowRun(
    input: WorkflowRunAuthorityInput,
    options: { signal?: AbortSignal } = {},
  ): Promise<void> {
    return authorizeWorkflowRun(this.graphqlClient, input, options);
  }

}

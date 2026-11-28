import type { GraphQLClient } from "graphql-request";
import { z } from "zod";
import { withinDeadline } from "./integration-connection.js";
import { AUTHORIZE_WORKFLOW_RUN_QUERY } from "./operations.js";
import type {
  SdkAuthorizeWorkflowRunQuery,
  SdkAuthorizeWorkflowRunQueryVariables,
} from "./types/generated.js";

export type WorkflowRunAuthorityInput = SdkAuthorizeWorkflowRunQueryVariables;

/** The actor's approved workflow run/environment authority remains server-owned. */
export const authorizeWorkflowRun = async (
  client: GraphQLClient,
  input: WorkflowRunAuthorityInput,
  options: { signal?: AbortSignal } = {},
): Promise<void> => {
  const variables = z
    .object({ runId: z.string().uuid(), environmentId: z.string().uuid() })
    .strict()
    .parse(input);
  const signal = AbortSignal.any([
    AbortSignal.timeout(5000),
    ...(options.signal ? [options.signal] : []),
  ]);
  signal.throwIfAborted();
  const result = await withinDeadline(
    client.request<
      SdkAuthorizeWorkflowRunQuery,
      SdkAuthorizeWorkflowRunQueryVariables
    >({ document: AUTHORIZE_WORKFLOW_RUN_QUERY, variables, signal }),
    signal,
  );
  signal.throwIfAborted();
  if (result.authorized !== true)
    throw new Error("Workflow run authorization denied");
};

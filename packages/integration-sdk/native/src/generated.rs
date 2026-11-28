// Generated from workflow-operations.graphql + api/schema.graphql. Do not edit.
use serde::{Deserialize, Serialize};
use crate::{Input, Uuid};

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowWorkspacesVariables {
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowWorkspacesDataCurrentUserDefaultWorkspace {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowWorkspacesDataCurrentUser {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "defaultWorkspace", deserialize_with = "crate::present")]
    pub default_workspace: Option<WorkflowWorkspacesDataCurrentUserDefaultWorkspace>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowWorkspacesDataWorkspacesNodes {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "name", deserialize_with = "crate::present")]
    pub name: Option<String>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowWorkspacesDataWorkspaces {
    #[serde(rename = "nodes")]
    pub nodes: Vec<Option<WorkflowWorkspacesDataWorkspacesNodes>>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowWorkspacesData {
    #[serde(rename = "currentUser", deserialize_with = "crate::present")]
    pub current_user: Option<WorkflowWorkspacesDataCurrentUser>,
    #[serde(rename = "workspaces", deserialize_with = "crate::present")]
    pub workspaces: Option<WorkflowWorkspacesDataWorkspaces>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const WORKFLOW_WORKSPACES_DOCUMENT: &str = "query WorkflowWorkspaces {\n  currentUser {\n    id\n    defaultWorkspace {\n      id\n      __typename\n    }\n    __typename\n  }\n  workspaces(first: 100, orderBy: ID_ASC) {\n    nodes {\n      id\n      name\n      __typename\n    }\n    __typename\n  }\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowLibraryVariables {
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowLibraryDataWorkflowsNodesVersion {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "revision")]
    pub revision: i32,
    #[serde(rename = "definition")]
    pub definition: serde_json::Value,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowLibraryDataWorkflowsNodes {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
    #[serde(rename = "name")]
    pub name: String,
    #[serde(rename = "description")]
    pub description: String,
    #[serde(rename = "currentVersionId", deserialize_with = "crate::present")]
    pub current_version_id: Option<Uuid>,
    #[serde(rename = "version", deserialize_with = "crate::present")]
    pub version: Option<WorkflowLibraryDataWorkflowsNodesVersion>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowLibraryDataWorkflows {
    #[serde(rename = "nodes")]
    pub nodes: Vec<Option<WorkflowLibraryDataWorkflowsNodes>>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub enum WorkflowRunStatus {
    #[serde(rename = "cancel_requested")]
    CancelRequested,
    #[serde(rename = "cancelled")]
    Cancelled,
    #[serde(rename = "expired")]
    Expired,
    #[serde(rename = "failed")]
    Failed,
    #[serde(rename = "indeterminate")]
    Indeterminate,
    #[serde(rename = "partial")]
    Partial,
    #[serde(rename = "prepared")]
    Prepared,
    #[serde(rename = "running")]
    Running,
    #[serde(rename = "verified")]
    Verified,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowLibraryDataWorkflowRunsNodesVersionWorkflow {
    #[serde(rename = "name")]
    pub name: String,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowLibraryDataWorkflowRunsNodesVersion {
    #[serde(rename = "revision")]
    pub revision: i32,
    #[serde(rename = "workflow", deserialize_with = "crate::present")]
    pub workflow: Option<WorkflowLibraryDataWorkflowRunsNodesVersionWorkflow>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowLibraryDataWorkflowRunsNodes {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
    #[serde(rename = "workflowVersionId")]
    pub workflow_version_id: Uuid,
    #[serde(rename = "effectiveStatus", deserialize_with = "crate::present")]
    pub effective_status: Option<WorkflowRunStatus>,
    #[serde(rename = "verifiedSteps")]
    pub verified_steps: i32,
    #[serde(rename = "createdAt")]
    pub created_at: String,
    #[serde(rename = "expiresAt")]
    pub expires_at: String,
    #[serde(rename = "version", deserialize_with = "crate::present")]
    pub version: Option<WorkflowLibraryDataWorkflowRunsNodesVersion>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowLibraryDataWorkflowRuns {
    #[serde(rename = "nodes")]
    pub nodes: Vec<Option<WorkflowLibraryDataWorkflowRunsNodes>>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowLibraryData {
    #[serde(rename = "workflows", deserialize_with = "crate::present")]
    pub workflows: Option<WorkflowLibraryDataWorkflows>,
    #[serde(rename = "workflowRuns", deserialize_with = "crate::present")]
    pub workflow_runs: Option<WorkflowLibraryDataWorkflowRuns>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const WORKFLOW_LIBRARY_DOCUMENT: &str = "query WorkflowLibrary($workspaceId: UUID!) {\n  workflows(\n    condition: {workspaceId: $workspaceId}\n    first: 100\n    orderBy: [CREATED_AT_DESC, ID_DESC]\n  ) {\n    nodes {\n      ...SavedWorkflow\n      __typename\n    }\n    __typename\n  }\n  workflowRuns(\n    condition: {workspaceId: $workspaceId}\n    first: 50\n    orderBy: [CREATED_AT_DESC, ID_DESC]\n  ) {\n    nodes {\n      ...WorkflowReceipt\n      __typename\n    }\n    __typename\n  }\n  __typename\n}\n\nfragment SavedWorkflow on Workflow {\n  id\n  workspaceId\n  name\n  description\n  currentVersionId\n  version: workflowVersionByCurrentVersionIdAndId {\n    id\n    revision\n    definition\n    __typename\n  }\n  __typename\n}\n\nfragment WorkflowReceipt on WorkflowRun {\n  id\n  workspaceId\n  workflowVersionId\n  effectiveStatus\n  verifiedSteps\n  createdAt\n  expiresAt\n  version: workflowVersionWorkspace {\n    revision\n    workflow: workflowWorkspace {\n      name\n      __typename\n    }\n    __typename\n  }\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowVersionVariables {
    #[serde(rename = "id")]
    pub id: Uuid,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowVersionDataWorkflowVersion {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
    #[serde(rename = "revision")]
    pub revision: i32,
    #[serde(rename = "definition")]
    pub definition: serde_json::Value,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowVersionData {
    #[serde(rename = "workflowVersion", deserialize_with = "crate::present")]
    pub workflow_version: Option<WorkflowVersionDataWorkflowVersion>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const WORKFLOW_VERSION_DOCUMENT: &str = "query WorkflowVersion($id: UUID!) {\n  workflowVersion(id: $id) {\n    id\n    workspaceId\n    revision\n    definition\n    __typename\n  }\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PrepareWorkflowRunInput {
    #[serde(rename = "clientMutationId", default, skip_serializing_if = "Input::is_missing")]
    pub client_mutation_id: Input<String>,
    #[serde(rename = "pCommitment", default, skip_serializing_if = "Input::is_missing")]
    pub p_commitment: Input<String>,
    #[serde(rename = "pEnvironmentId", default, skip_serializing_if = "Input::is_missing")]
    pub p_environment_id: Input<Uuid>,
    #[serde(rename = "pId", default, skip_serializing_if = "Input::is_missing")]
    pub p_id: Input<Uuid>,
    #[serde(rename = "pSessionId", default, skip_serializing_if = "Input::is_missing")]
    pub p_session_id: Input<Uuid>,
    #[serde(rename = "pVersionId", default, skip_serializing_if = "Input::is_missing")]
    pub p_version_id: Input<Uuid>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PrepareWorkflowRunVariables {
    #[serde(rename = "input")]
    pub input: PrepareWorkflowRunInput,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PrepareWorkflowRunDataPrepareWorkflowRunResult {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "expiresAt")]
    pub expires_at: String,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PrepareWorkflowRunDataPrepareWorkflowRun {
    #[serde(rename = "result", deserialize_with = "crate::present")]
    pub result: Option<PrepareWorkflowRunDataPrepareWorkflowRunResult>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PrepareWorkflowRunData {
    #[serde(rename = "prepareWorkflowRun", deserialize_with = "crate::present")]
    pub prepare_workflow_run: Option<PrepareWorkflowRunDataPrepareWorkflowRun>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const PREPARE_WORKFLOW_RUN_DOCUMENT: &str = "mutation PrepareWorkflowRun($input: PrepareWorkflowRunInput!) {\n  prepareWorkflowRun(input: $input) {\n    result {\n      id\n      expiresAt\n      __typename\n    }\n    __typename\n  }\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ClaimWorkflowRunInput {
    #[serde(rename = "clientMutationId", default, skip_serializing_if = "Input::is_missing")]
    pub client_mutation_id: Input<String>,
    #[serde(rename = "pCommitment", default, skip_serializing_if = "Input::is_missing")]
    pub p_commitment: Input<String>,
    #[serde(rename = "pEnvironmentId", default, skip_serializing_if = "Input::is_missing")]
    pub p_environment_id: Input<Uuid>,
    #[serde(rename = "pId", default, skip_serializing_if = "Input::is_missing")]
    pub p_id: Input<Uuid>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ClaimWorkflowRunVariables {
    #[serde(rename = "input")]
    pub input: ClaimWorkflowRunInput,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ClaimWorkflowRunDataClaimWorkflowRunResult {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "expiresAt")]
    pub expires_at: String,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ClaimWorkflowRunDataClaimWorkflowRun {
    #[serde(rename = "result", deserialize_with = "crate::present")]
    pub result: Option<ClaimWorkflowRunDataClaimWorkflowRunResult>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ClaimWorkflowRunData {
    #[serde(rename = "claimWorkflowRun", deserialize_with = "crate::present")]
    pub claim_workflow_run: Option<ClaimWorkflowRunDataClaimWorkflowRun>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const CLAIM_WORKFLOW_RUN_DOCUMENT: &str = "mutation ClaimWorkflowRun($input: ClaimWorkflowRunInput!) {\n  claimWorkflowRun(input: $input) {\n    result {\n      id\n      expiresAt\n      __typename\n    }\n    __typename\n  }\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CancelWorkflowRunInput {
    #[serde(rename = "clientMutationId", default, skip_serializing_if = "Input::is_missing")]
    pub client_mutation_id: Input<String>,
    #[serde(rename = "pId", default, skip_serializing_if = "Input::is_missing")]
    pub p_id: Input<Uuid>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CancelWorkflowRunVariables {
    #[serde(rename = "input")]
    pub input: CancelWorkflowRunInput,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CancelWorkflowRunDataCancelWorkflowRunResult {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "status")]
    pub status: WorkflowRunStatus,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CancelWorkflowRunDataCancelWorkflowRun {
    #[serde(rename = "result", deserialize_with = "crate::present")]
    pub result: Option<CancelWorkflowRunDataCancelWorkflowRunResult>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CancelWorkflowRunData {
    #[serde(rename = "cancelWorkflowRun", deserialize_with = "crate::present")]
    pub cancel_workflow_run: Option<CancelWorkflowRunDataCancelWorkflowRun>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const CANCEL_WORKFLOW_RUN_DOCUMENT: &str = "mutation CancelWorkflowRun($input: CancelWorkflowRunInput!) {\n  cancelWorkflowRun(input: $input) {\n    result {\n      id\n      status\n      __typename\n    }\n    __typename\n  }\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowRunRecoveryVariables {
    #[serde(rename = "id")]
    pub id: Uuid,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowRunRecoveryDataWorkflowRun {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
    #[serde(rename = "sessionId", deserialize_with = "crate::present")]
    pub session_id: Option<Uuid>,
    #[serde(rename = "environmentId")]
    pub environment_id: Uuid,
    #[serde(rename = "status")]
    pub status: WorkflowRunStatus,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowRunRecoveryData {
    #[serde(rename = "workflowRun", deserialize_with = "crate::present")]
    pub workflow_run: Option<WorkflowRunRecoveryDataWorkflowRun>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const WORKFLOW_RUN_RECOVERY_DOCUMENT: &str = "query WorkflowRunRecovery($id: UUID!) {\n  workflowRun(id: $id) {\n    id\n    workspaceId\n    sessionId\n    environmentId\n    status\n    __typename\n  }\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct FinishWorkflowRunInput {
    #[serde(rename = "clientMutationId", default, skip_serializing_if = "Input::is_missing")]
    pub client_mutation_id: Input<String>,
    #[serde(rename = "pCommitment", default, skip_serializing_if = "Input::is_missing")]
    pub p_commitment: Input<String>,
    #[serde(rename = "pEnvironmentId", default, skip_serializing_if = "Input::is_missing")]
    pub p_environment_id: Input<Uuid>,
    #[serde(rename = "pId", default, skip_serializing_if = "Input::is_missing")]
    pub p_id: Input<Uuid>,
    #[serde(rename = "pStatus", default, skip_serializing_if = "Input::is_missing")]
    pub p_status: Input<WorkflowRunStatus>,
    #[serde(rename = "pVerifiedSteps", default, skip_serializing_if = "Input::is_missing")]
    pub p_verified_steps: Input<i32>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct FinishWorkflowRunVariables {
    #[serde(rename = "input")]
    pub input: FinishWorkflowRunInput,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct FinishWorkflowRunDataFinishWorkflowRunResult {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "verifiedSteps")]
    pub verified_steps: i32,
    #[serde(rename = "status")]
    pub status: WorkflowRunStatus,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct FinishWorkflowRunDataFinishWorkflowRun {
    #[serde(rename = "result", deserialize_with = "crate::present")]
    pub result: Option<FinishWorkflowRunDataFinishWorkflowRunResult>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct FinishWorkflowRunData {
    #[serde(rename = "finishWorkflowRun", deserialize_with = "crate::present")]
    pub finish_workflow_run: Option<FinishWorkflowRunDataFinishWorkflowRun>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const FINISH_WORKFLOW_RUN_DOCUMENT: &str = "mutation FinishWorkflowRun($input: FinishWorkflowRunInput!) {\n  finishWorkflowRun(input: $input) {\n    result {\n      id\n      verifiedSteps\n      status\n      __typename\n    }\n    __typename\n  }\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowRunAuthorityVariables {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "environmentId")]
    pub environment_id: Uuid,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowRunAuthorityData {
    #[serde(rename = "authorizeWorkflowRun", deserialize_with = "crate::present")]
    pub authorize_workflow_run: Option<bool>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const WORKFLOW_RUN_AUTHORITY_DOCUMENT: &str = "query WorkflowRunAuthority($id: UUID!, $environmentId: UUID!) {\n  authorizeWorkflowRun(pId: $id, pEnvironmentId: $environmentId)\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RegisterWorkflowEnvironmentInput {
    #[serde(rename = "clientMutationId", default, skip_serializing_if = "Input::is_missing")]
    pub client_mutation_id: Input<String>,
    #[serde(rename = "pInstallationId", default, skip_serializing_if = "Input::is_missing")]
    pub p_installation_id: Input<Uuid>,
    #[serde(rename = "pWorkspaceId", default, skip_serializing_if = "Input::is_missing")]
    pub p_workspace_id: Input<Uuid>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RegisterWorkflowEnvironmentVariables {
    #[serde(rename = "input")]
    pub input: RegisterWorkflowEnvironmentInput,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RegisterWorkflowEnvironmentDataRegisterWorkflowEnvironmentResult {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
    #[serde(rename = "ownerUserId")]
    pub owner_user_id: Uuid,
    #[serde(rename = "revokedAt", deserialize_with = "crate::present")]
    pub revoked_at: Option<String>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RegisterWorkflowEnvironmentDataRegisterWorkflowEnvironment {
    #[serde(rename = "result", deserialize_with = "crate::present")]
    pub result: Option<RegisterWorkflowEnvironmentDataRegisterWorkflowEnvironmentResult>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RegisterWorkflowEnvironmentData {
    #[serde(rename = "registerWorkflowEnvironment", deserialize_with = "crate::present")]
    pub register_workflow_environment: Option<RegisterWorkflowEnvironmentDataRegisterWorkflowEnvironment>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const REGISTER_WORKFLOW_ENVIRONMENT_DOCUMENT: &str = "mutation RegisterWorkflowEnvironment($input: RegisterWorkflowEnvironmentInput!) {\n  registerWorkflowEnvironment(input: $input) {\n    result {\n      id\n      workspaceId\n      ownerUserId\n      revokedAt\n      __typename\n    }\n    __typename\n  }\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RevokeWorkflowEnvironmentInput {
    #[serde(rename = "clientMutationId", default, skip_serializing_if = "Input::is_missing")]
    pub client_mutation_id: Input<String>,
    #[serde(rename = "pId", default, skip_serializing_if = "Input::is_missing")]
    pub p_id: Input<Uuid>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RevokeWorkflowEnvironmentVariables {
    #[serde(rename = "input")]
    pub input: RevokeWorkflowEnvironmentInput,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RevokeWorkflowEnvironmentDataRevokeWorkflowEnvironmentResult {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "revokedAt", deserialize_with = "crate::present")]
    pub revoked_at: Option<String>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RevokeWorkflowEnvironmentDataRevokeWorkflowEnvironment {
    #[serde(rename = "result", deserialize_with = "crate::present")]
    pub result: Option<RevokeWorkflowEnvironmentDataRevokeWorkflowEnvironmentResult>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RevokeWorkflowEnvironmentData {
    #[serde(rename = "revokeWorkflowEnvironment", deserialize_with = "crate::present")]
    pub revoke_workflow_environment: Option<RevokeWorkflowEnvironmentDataRevokeWorkflowEnvironment>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const REVOKE_WORKFLOW_ENVIRONMENT_DOCUMENT: &str = "mutation RevokeWorkflowEnvironment($input: RevokeWorkflowEnvironmentInput!) {\n  revokeWorkflowEnvironment(input: $input) {\n    result {\n      id\n      revokedAt\n      __typename\n    }\n    __typename\n  }\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowAuthoringAllowedVariables {
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowAuthoringAllowedData {
    #[serde(rename = "workflowAuthoringAllowed", deserialize_with = "crate::present")]
    pub workflow_authoring_allowed: Option<bool>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const WORKFLOW_AUTHORING_ALLOWED_DOCUMENT: &str = "query WorkflowAuthoringAllowed($workspaceId: UUID!) {\n  workflowAuthoringAllowed(pWorkspaceId: $workspaceId)\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RecentWorkflowSessionsVariables {
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
    #[serde(rename = "after", default, skip_serializing_if = "Input::is_missing")]
    pub after: Input<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RecentWorkflowSessionsDataWorkflowSessionsNodes {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
    #[serde(rename = "title")]
    pub title: String,
    #[serde(rename = "workflowId", deserialize_with = "crate::present")]
    pub workflow_id: Option<Uuid>,
    #[serde(rename = "updatedAt")]
    pub updated_at: String,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RecentWorkflowSessionsDataWorkflowSessionsPageInfo {
    #[serde(rename = "hasNextPage")]
    pub has_next_page: bool,
    #[serde(rename = "endCursor", deserialize_with = "crate::present")]
    pub end_cursor: Option<String>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RecentWorkflowSessionsDataWorkflowSessions {
    #[serde(rename = "nodes")]
    pub nodes: Vec<Option<RecentWorkflowSessionsDataWorkflowSessionsNodes>>,
    #[serde(rename = "pageInfo")]
    pub page_info: RecentWorkflowSessionsDataWorkflowSessionsPageInfo,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RecentWorkflowSessionsData {
    #[serde(rename = "workflowSessions", deserialize_with = "crate::present")]
    pub workflow_sessions: Option<RecentWorkflowSessionsDataWorkflowSessions>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const RECENT_WORKFLOW_SESSIONS_DOCUMENT: &str = "query RecentWorkflowSessions($workspaceId: UUID!, $after: Cursor) {\n  workflowSessions(\n    condition: {workspaceId: $workspaceId}\n    first: 30\n    after: $after\n    orderBy: [UPDATED_AT_DESC, ID_DESC]\n  ) {\n    nodes {\n      ...WorkflowSessionSummary\n      __typename\n    }\n    pageInfo {\n      hasNextPage\n      endCursor\n      __typename\n    }\n    __typename\n  }\n  __typename\n}\n\nfragment WorkflowSessionSummary on WorkflowSession {\n  id\n  workspaceId\n  title\n  workflowId\n  updatedAt\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowSessionDetailVariables {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "after", default, skip_serializing_if = "Input::is_missing")]
    pub after: Input<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowSessionDetailDataWorkflowSessionWorkflowVersion {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "revision")]
    pub revision: i32,
    #[serde(rename = "definition")]
    pub definition: serde_json::Value,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowSessionDetailDataWorkflowSessionWorkflow {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
    #[serde(rename = "name")]
    pub name: String,
    #[serde(rename = "description")]
    pub description: String,
    #[serde(rename = "currentVersionId", deserialize_with = "crate::present")]
    pub current_version_id: Option<Uuid>,
    #[serde(rename = "version", deserialize_with = "crate::present")]
    pub version: Option<WorkflowSessionDetailDataWorkflowSessionWorkflowVersion>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowSessionDetailDataWorkflowSession {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
    #[serde(rename = "title")]
    pub title: String,
    #[serde(rename = "workflowId", deserialize_with = "crate::present")]
    pub workflow_id: Option<Uuid>,
    #[serde(rename = "updatedAt")]
    pub updated_at: String,
    #[serde(rename = "__typename")]
    pub __typename: String,
    #[serde(rename = "workflow", deserialize_with = "crate::present")]
    pub workflow: Option<WorkflowSessionDetailDataWorkflowSessionWorkflow>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowSessionDetailDataWorkflowRunsNodesVersionWorkflow {
    #[serde(rename = "name")]
    pub name: String,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowSessionDetailDataWorkflowRunsNodesVersion {
    #[serde(rename = "revision")]
    pub revision: i32,
    #[serde(rename = "workflow", deserialize_with = "crate::present")]
    pub workflow: Option<WorkflowSessionDetailDataWorkflowRunsNodesVersionWorkflow>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowSessionDetailDataWorkflowRunsNodes {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
    #[serde(rename = "workflowVersionId")]
    pub workflow_version_id: Uuid,
    #[serde(rename = "effectiveStatus", deserialize_with = "crate::present")]
    pub effective_status: Option<WorkflowRunStatus>,
    #[serde(rename = "verifiedSteps")]
    pub verified_steps: i32,
    #[serde(rename = "createdAt")]
    pub created_at: String,
    #[serde(rename = "expiresAt")]
    pub expires_at: String,
    #[serde(rename = "version", deserialize_with = "crate::present")]
    pub version: Option<WorkflowSessionDetailDataWorkflowRunsNodesVersion>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowSessionDetailDataWorkflowRunsPageInfo {
    #[serde(rename = "hasNextPage")]
    pub has_next_page: bool,
    #[serde(rename = "endCursor", deserialize_with = "crate::present")]
    pub end_cursor: Option<String>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowSessionDetailDataWorkflowRuns {
    #[serde(rename = "nodes")]
    pub nodes: Vec<Option<WorkflowSessionDetailDataWorkflowRunsNodes>>,
    #[serde(rename = "pageInfo")]
    pub page_info: WorkflowSessionDetailDataWorkflowRunsPageInfo,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowSessionDetailData {
    #[serde(rename = "workflowSession", deserialize_with = "crate::present")]
    pub workflow_session: Option<WorkflowSessionDetailDataWorkflowSession>,
    #[serde(rename = "workflowRuns", deserialize_with = "crate::present")]
    pub workflow_runs: Option<WorkflowSessionDetailDataWorkflowRuns>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const WORKFLOW_SESSION_DETAIL_DOCUMENT: &str = "query WorkflowSessionDetail($id: UUID!, $after: Cursor) {\n  workflowSession(id: $id) {\n    ...WorkflowSessionSummary\n    workflow: workflowWorkspace {\n      ...SavedWorkflow\n      __typename\n    }\n    __typename\n  }\n  workflowRuns(\n    condition: {sessionId: $id}\n    first: 30\n    after: $after\n    orderBy: [CREATED_AT_DESC, ID_DESC]\n  ) {\n    nodes {\n      ...WorkflowReceipt\n      __typename\n    }\n    pageInfo {\n      hasNextPage\n      endCursor\n      __typename\n    }\n    __typename\n  }\n  __typename\n}\n\nfragment WorkflowSessionSummary on WorkflowSession {\n  id\n  workspaceId\n  title\n  workflowId\n  updatedAt\n  __typename\n}\n\nfragment SavedWorkflow on Workflow {\n  id\n  workspaceId\n  name\n  description\n  currentVersionId\n  version: workflowVersionByCurrentVersionIdAndId {\n    id\n    revision\n    definition\n    __typename\n  }\n  __typename\n}\n\nfragment WorkflowReceipt on WorkflowRun {\n  id\n  workspaceId\n  workflowVersionId\n  effectiveStatus\n  verifiedSteps\n  createdAt\n  expiresAt\n  version: workflowVersionWorkspace {\n    revision\n    workflow: workflowWorkspace {\n      name\n      __typename\n    }\n    __typename\n  }\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CreateWorkflowSessionInput {
    #[serde(rename = "clientMutationId", default, skip_serializing_if = "Input::is_missing")]
    pub client_mutation_id: Input<String>,
    #[serde(rename = "pWorkflowId", default, skip_serializing_if = "Input::is_missing")]
    pub p_workflow_id: Input<Uuid>,
    #[serde(rename = "pWorkspaceId", default, skip_serializing_if = "Input::is_missing")]
    pub p_workspace_id: Input<Uuid>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CreateWorkflowSessionVariables {
    #[serde(rename = "input")]
    pub input: CreateWorkflowSessionInput,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CreateWorkflowSessionDataCreateWorkflowSessionResult {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
    #[serde(rename = "title")]
    pub title: String,
    #[serde(rename = "workflowId", deserialize_with = "crate::present")]
    pub workflow_id: Option<Uuid>,
    #[serde(rename = "updatedAt")]
    pub updated_at: String,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CreateWorkflowSessionDataCreateWorkflowSession {
    #[serde(rename = "result", deserialize_with = "crate::present")]
    pub result: Option<CreateWorkflowSessionDataCreateWorkflowSessionResult>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CreateWorkflowSessionData {
    #[serde(rename = "createWorkflowSession", deserialize_with = "crate::present")]
    pub create_workflow_session: Option<CreateWorkflowSessionDataCreateWorkflowSession>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const CREATE_WORKFLOW_SESSION_DOCUMENT: &str = "mutation CreateWorkflowSession($input: CreateWorkflowSessionInput!) {\n  createWorkflowSession(input: $input) {\n    result {\n      ...WorkflowSessionSummary\n      __typename\n    }\n    __typename\n  }\n  __typename\n}\n\nfragment WorkflowSessionSummary on WorkflowSession {\n  id\n  workspaceId\n  title\n  workflowId\n  updatedAt\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct BindWorkflowSessionInput {
    #[serde(rename = "clientMutationId", default, skip_serializing_if = "Input::is_missing")]
    pub client_mutation_id: Input<String>,
    #[serde(rename = "pId", default, skip_serializing_if = "Input::is_missing")]
    pub p_id: Input<Uuid>,
    #[serde(rename = "pWorkflowId", default, skip_serializing_if = "Input::is_missing")]
    pub p_workflow_id: Input<Uuid>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct BindWorkflowSessionVariables {
    #[serde(rename = "input")]
    pub input: BindWorkflowSessionInput,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct BindWorkflowSessionDataBindWorkflowSessionResult {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
    #[serde(rename = "title")]
    pub title: String,
    #[serde(rename = "workflowId", deserialize_with = "crate::present")]
    pub workflow_id: Option<Uuid>,
    #[serde(rename = "updatedAt")]
    pub updated_at: String,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct BindWorkflowSessionDataBindWorkflowSession {
    #[serde(rename = "result", deserialize_with = "crate::present")]
    pub result: Option<BindWorkflowSessionDataBindWorkflowSessionResult>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct BindWorkflowSessionData {
    #[serde(rename = "bindWorkflowSession", deserialize_with = "crate::present")]
    pub bind_workflow_session: Option<BindWorkflowSessionDataBindWorkflowSession>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const BIND_WORKFLOW_SESSION_DOCUMENT: &str = "mutation BindWorkflowSession($input: BindWorkflowSessionInput!) {\n  bindWorkflowSession(input: $input) {\n    result {\n      ...WorkflowSessionSummary\n      __typename\n    }\n    __typename\n  }\n  __typename\n}\n\nfragment WorkflowSessionSummary on WorkflowSession {\n  id\n  workspaceId\n  title\n  workflowId\n  updatedAt\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct LatestWorkflowAttemptVariables {
    #[serde(rename = "versionId")]
    pub version_id: Uuid,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct LatestWorkflowAttemptDataLatestWorkflowAttempt {
    #[serde(rename = "id")]
    pub id: Uuid,
    #[serde(rename = "status")]
    pub status: WorkflowRunStatus,
    #[serde(rename = "effectiveStatus", deserialize_with = "crate::present")]
    pub effective_status: Option<WorkflowRunStatus>,
    #[serde(rename = "verifiedSteps")]
    pub verified_steps: i32,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct LatestWorkflowAttemptData {
    #[serde(rename = "latestWorkflowAttempt", deserialize_with = "crate::present")]
    pub latest_workflow_attempt: Option<LatestWorkflowAttemptDataLatestWorkflowAttempt>,
    #[serde(rename = "__typename")]
    pub __typename: String,
}

const LATEST_WORKFLOW_ATTEMPT_DOCUMENT: &str = "query LatestWorkflowAttempt($versionId: UUID!) {\n  latestWorkflowAttempt(pVersionId: $versionId) {\n    id\n    status\n    effectiveStatus\n    verifiedSteps\n    __typename\n  }\n  __typename\n}";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "operationName", content = "variables", deny_unknown_fields)]
pub enum Request {
    WorkflowWorkspaces(WorkflowWorkspacesVariables),
    WorkflowLibrary(WorkflowLibraryVariables),
    WorkflowVersion(WorkflowVersionVariables),
    PrepareWorkflowRun(PrepareWorkflowRunVariables),
    ClaimWorkflowRun(ClaimWorkflowRunVariables),
    CancelWorkflowRun(CancelWorkflowRunVariables),
    WorkflowRunRecovery(WorkflowRunRecoveryVariables),
    FinishWorkflowRun(FinishWorkflowRunVariables),
    WorkflowRunAuthority(WorkflowRunAuthorityVariables),
    RegisterWorkflowEnvironment(RegisterWorkflowEnvironmentVariables),
    RevokeWorkflowEnvironment(RevokeWorkflowEnvironmentVariables),
    WorkflowAuthoringAllowed(WorkflowAuthoringAllowedVariables),
    RecentWorkflowSessions(RecentWorkflowSessionsVariables),
    WorkflowSessionDetail(WorkflowSessionDetailVariables),
    CreateWorkflowSession(CreateWorkflowSessionVariables),
    BindWorkflowSession(BindWorkflowSessionVariables),
    LatestWorkflowAttempt(LatestWorkflowAttemptVariables),
}

#[derive(Debug, Clone, PartialEq)]
pub enum Response {
    WorkflowWorkspaces(WorkflowWorkspacesData),
    WorkflowLibrary(WorkflowLibraryData),
    WorkflowVersion(WorkflowVersionData),
    PrepareWorkflowRun(PrepareWorkflowRunData),
    ClaimWorkflowRun(ClaimWorkflowRunData),
    CancelWorkflowRun(CancelWorkflowRunData),
    WorkflowRunRecovery(WorkflowRunRecoveryData),
    FinishWorkflowRun(FinishWorkflowRunData),
    WorkflowRunAuthority(WorkflowRunAuthorityData),
    RegisterWorkflowEnvironment(RegisterWorkflowEnvironmentData),
    RevokeWorkflowEnvironment(RevokeWorkflowEnvironmentData),
    WorkflowAuthoringAllowed(WorkflowAuthoringAllowedData),
    RecentWorkflowSessions(RecentWorkflowSessionsData),
    WorkflowSessionDetail(WorkflowSessionDetailData),
    CreateWorkflowSession(CreateWorkflowSessionData),
    BindWorkflowSession(BindWorkflowSessionData),
    LatestWorkflowAttempt(LatestWorkflowAttemptData),
}

impl Request {
    pub fn operation_name(&self) -> &'static str { match self {
        Self::WorkflowWorkspaces(..) => "WorkflowWorkspaces",
        Self::WorkflowLibrary(..) => "WorkflowLibrary",
        Self::WorkflowVersion(..) => "WorkflowVersion",
        Self::PrepareWorkflowRun(..) => "PrepareWorkflowRun",
        Self::ClaimWorkflowRun(..) => "ClaimWorkflowRun",
        Self::CancelWorkflowRun(..) => "CancelWorkflowRun",
        Self::WorkflowRunRecovery(..) => "WorkflowRunRecovery",
        Self::FinishWorkflowRun(..) => "FinishWorkflowRun",
        Self::WorkflowRunAuthority(..) => "WorkflowRunAuthority",
        Self::RegisterWorkflowEnvironment(..) => "RegisterWorkflowEnvironment",
        Self::RevokeWorkflowEnvironment(..) => "RevokeWorkflowEnvironment",
        Self::WorkflowAuthoringAllowed(..) => "WorkflowAuthoringAllowed",
        Self::RecentWorkflowSessions(..) => "RecentWorkflowSessions",
        Self::WorkflowSessionDetail(..) => "WorkflowSessionDetail",
        Self::CreateWorkflowSession(..) => "CreateWorkflowSession",
        Self::BindWorkflowSession(..) => "BindWorkflowSession",
        Self::LatestWorkflowAttempt(..) => "LatestWorkflowAttempt",
    } }
    pub(crate) fn body(&self) -> Result<serde_json::Value, serde_json::Error> { match self {
        Self::WorkflowWorkspaces(variables) => Ok(serde_json::json!({"operationName": "WorkflowWorkspaces", "query": WORKFLOW_WORKSPACES_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::WorkflowLibrary(variables) => Ok(serde_json::json!({"operationName": "WorkflowLibrary", "query": WORKFLOW_LIBRARY_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::WorkflowVersion(variables) => Ok(serde_json::json!({"operationName": "WorkflowVersion", "query": WORKFLOW_VERSION_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::PrepareWorkflowRun(variables) => Ok(serde_json::json!({"operationName": "PrepareWorkflowRun", "query": PREPARE_WORKFLOW_RUN_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::ClaimWorkflowRun(variables) => Ok(serde_json::json!({"operationName": "ClaimWorkflowRun", "query": CLAIM_WORKFLOW_RUN_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::CancelWorkflowRun(variables) => Ok(serde_json::json!({"operationName": "CancelWorkflowRun", "query": CANCEL_WORKFLOW_RUN_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::WorkflowRunRecovery(variables) => Ok(serde_json::json!({"operationName": "WorkflowRunRecovery", "query": WORKFLOW_RUN_RECOVERY_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::FinishWorkflowRun(variables) => Ok(serde_json::json!({"operationName": "FinishWorkflowRun", "query": FINISH_WORKFLOW_RUN_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::WorkflowRunAuthority(variables) => Ok(serde_json::json!({"operationName": "WorkflowRunAuthority", "query": WORKFLOW_RUN_AUTHORITY_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::RegisterWorkflowEnvironment(variables) => Ok(serde_json::json!({"operationName": "RegisterWorkflowEnvironment", "query": REGISTER_WORKFLOW_ENVIRONMENT_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::RevokeWorkflowEnvironment(variables) => Ok(serde_json::json!({"operationName": "RevokeWorkflowEnvironment", "query": REVOKE_WORKFLOW_ENVIRONMENT_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::WorkflowAuthoringAllowed(variables) => Ok(serde_json::json!({"operationName": "WorkflowAuthoringAllowed", "query": WORKFLOW_AUTHORING_ALLOWED_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::RecentWorkflowSessions(variables) => Ok(serde_json::json!({"operationName": "RecentWorkflowSessions", "query": RECENT_WORKFLOW_SESSIONS_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::WorkflowSessionDetail(variables) => Ok(serde_json::json!({"operationName": "WorkflowSessionDetail", "query": WORKFLOW_SESSION_DETAIL_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::CreateWorkflowSession(variables) => Ok(serde_json::json!({"operationName": "CreateWorkflowSession", "query": CREATE_WORKFLOW_SESSION_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::BindWorkflowSession(variables) => Ok(serde_json::json!({"operationName": "BindWorkflowSession", "query": BIND_WORKFLOW_SESSION_DOCUMENT, "variables": serde_json::to_value(variables)?})),
        Self::LatestWorkflowAttempt(variables) => Ok(serde_json::json!({"operationName": "LatestWorkflowAttempt", "query": LATEST_WORKFLOW_ATTEMPT_DOCUMENT, "variables": serde_json::to_value(variables)?})),
    } }
    pub(crate) fn response(&self, data: serde_json::Value) -> Result<Response, serde_json::Error> { match self {
        Self::WorkflowWorkspaces(..) => serde_json::from_value(data).map(Response::WorkflowWorkspaces),
        Self::WorkflowLibrary(..) => serde_json::from_value(data).map(Response::WorkflowLibrary),
        Self::WorkflowVersion(..) => serde_json::from_value(data).map(Response::WorkflowVersion),
        Self::PrepareWorkflowRun(..) => serde_json::from_value(data).map(Response::PrepareWorkflowRun),
        Self::ClaimWorkflowRun(..) => serde_json::from_value(data).map(Response::ClaimWorkflowRun),
        Self::CancelWorkflowRun(..) => serde_json::from_value(data).map(Response::CancelWorkflowRun),
        Self::WorkflowRunRecovery(..) => serde_json::from_value(data).map(Response::WorkflowRunRecovery),
        Self::FinishWorkflowRun(..) => serde_json::from_value(data).map(Response::FinishWorkflowRun),
        Self::WorkflowRunAuthority(..) => serde_json::from_value(data).map(Response::WorkflowRunAuthority),
        Self::RegisterWorkflowEnvironment(..) => serde_json::from_value(data).map(Response::RegisterWorkflowEnvironment),
        Self::RevokeWorkflowEnvironment(..) => serde_json::from_value(data).map(Response::RevokeWorkflowEnvironment),
        Self::WorkflowAuthoringAllowed(..) => serde_json::from_value(data).map(Response::WorkflowAuthoringAllowed),
        Self::RecentWorkflowSessions(..) => serde_json::from_value(data).map(Response::RecentWorkflowSessions),
        Self::WorkflowSessionDetail(..) => serde_json::from_value(data).map(Response::WorkflowSessionDetail),
        Self::CreateWorkflowSession(..) => serde_json::from_value(data).map(Response::CreateWorkflowSession),
        Self::BindWorkflowSession(..) => serde_json::from_value(data).map(Response::BindWorkflowSession),
        Self::LatestWorkflowAttempt(..) => serde_json::from_value(data).map(Response::LatestWorkflowAttempt),
    } }
}
impl Response {
    pub fn into_data(self) -> Result<serde_json::Value, serde_json::Error> { match self {
        Self::WorkflowWorkspaces(data) => serde_json::to_value(data),
        Self::WorkflowLibrary(data) => serde_json::to_value(data),
        Self::WorkflowVersion(data) => serde_json::to_value(data),
        Self::PrepareWorkflowRun(data) => serde_json::to_value(data),
        Self::ClaimWorkflowRun(data) => serde_json::to_value(data),
        Self::CancelWorkflowRun(data) => serde_json::to_value(data),
        Self::WorkflowRunRecovery(data) => serde_json::to_value(data),
        Self::FinishWorkflowRun(data) => serde_json::to_value(data),
        Self::WorkflowRunAuthority(data) => serde_json::to_value(data),
        Self::RegisterWorkflowEnvironment(data) => serde_json::to_value(data),
        Self::RevokeWorkflowEnvironment(data) => serde_json::to_value(data),
        Self::WorkflowAuthoringAllowed(data) => serde_json::to_value(data),
        Self::RecentWorkflowSessions(data) => serde_json::to_value(data),
        Self::WorkflowSessionDetail(data) => serde_json::to_value(data),
        Self::CreateWorkflowSession(data) => serde_json::to_value(data),
        Self::BindWorkflowSession(data) => serde_json::to_value(data),
        Self::LatestWorkflowAttempt(data) => serde_json::to_value(data),
    } }
}

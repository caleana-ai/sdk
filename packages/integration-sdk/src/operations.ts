import { gql } from "graphql-request";

export const AUTHORIZE_WORKFLOW_RUN_QUERY = gql`
  query SdkAuthorizeWorkflowRun($runId: UUID!, $environmentId: UUID!) {
    authorized: authorizeWorkflowRun(
      pId: $runId
      pEnvironmentId: $environmentId
    )
  }
`;

const WORKSPACE_SESSION_FIELDS = gql`
  fragment SdkWorkspaceSessionFields on WorkspaceSession {
    id
    workspaceId
    sessionTitle
    context
    values
    dataUpdateRequestedAt
    createdAt
    updatedAt
    sessionSubjects {
      nodes {
        subjectId
      }
    }
  }
`;

const WORKSPACE_COLLECTION_FIELDS = gql`
  fragment SdkWorkspaceCollectionFields on WorkspaceCollection {
    id
    name
    description
    contextHints
  }
`;

export const SET_SESSION_VALUES_MUTATION = gql`
  mutation SetSessionValues($id: UUID!, $values: JSON!) {
    setWorkspaceSessionValues(input: { workspaceSessionId: $id, values: $values }) {
      workspaceSession: result {
        id
        values
      }
    }
  }
`;

export const CREATE_WORKSPACE_SESSION_WITH_INPUTS_MUTATION = gql`
  mutation CreateWorkspaceSessionWithInputs(
    $workspaceId: UUID!
    $subjectIds: [UUID!]
    $values: JSON
  ) {
    createWorkspaceSessionWithInputs(
      input: {
        pWorkspaceId: $workspaceId
        pSubjectIds: $subjectIds
        pValues: $values
      }
    ) {
      workspaceSessionEdge {
        node {
          ...SdkWorkspaceSessionFields
        }
      }
    }
  }
  ${WORKSPACE_SESSION_FIELDS}
`;

export const FETCH_SESSIONS_QUERY = gql`
  query FetchSessions($first: Int!, $after: Cursor, $workspaceId: UUID) {
    workspaceSessions(
      first: $first
      after: $after
      condition: { workspaceId: $workspaceId }
      orderBy: UPDATED_AT_DESC
    ) {
      nodes {
        ...SdkWorkspaceSessionFields
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
  ${WORKSPACE_SESSION_FIELDS}
`;

export const CLEAR_DATA_UPDATE_REQUEST_MUTATION = gql`
  mutation ClearDataUpdateRequest($id: UUID!, $expectedRequestedAt: Datetime) {
    acknowledgeWorkspaceSessionRefresh(
      input: { pId: $id, pExpectedRequestedAt: $expectedRequestedAt }
    ) {
      workspaceSession: result {
        id
        dataUpdateRequestedAt
      }
    }
  }
`;

export const REQUEST_SESSION_DATA_UPDATE_MUTATION = gql`
  mutation RequestSessionDataUpdate(
    $sessionId: UUID!
  ) {
    requestWorkspaceSessionRefresh(
      input: { pId: $sessionId }
    ) {
      workspaceSession: result {
        id
        dataUpdateRequestedAt
      }
    }
  }
`;

export const FETCH_SESSION_BY_ID_QUERY = gql`
  query FetchSessionById($id: UUID!) {
    workspaceSession(id: $id) {
      ...SdkWorkspaceSessionFields
    }
  }
  ${WORKSPACE_SESSION_FIELDS}
`;

export const FETCH_WORKSPACE_BY_ID_QUERY = gql`
  query FetchWorkspaceById($workspaceId: UUID!) {
    workspace(id: $workspaceId) {
      id
    }
  }
`;

export const FETCH_COLLECTION_BY_ID_QUERY = gql`
  query FetchCollectionById($id: UUID!) {
    workspaceCollection(id: $id) {
      ...SdkWorkspaceCollectionFields
    }
  }
  ${WORKSPACE_COLLECTION_FIELDS}
`;

export const FETCH_CLAIMED_DOCUMENT_WRITEBACK_QUERY = gql`
  query FetchClaimedDocumentWriteback($id: UUID!, $claimToken: UUID!) {
    documentDeliveryDispatch(writebackId: $id, claimToken: $claimToken)
  }
`;

export const COMPLETE_DOCUMENT_DESTINATION_WRITEBACK_MUTATION = gql`
  mutation CompleteDocumentDestinationWriteback(
    $writebackId: UUID!
    $claimToken: UUID!
    $status: DocumentWritebackStatus!
    $consumerMetadata: JSON!
  ) {
    completeDocumentDestinationWriteback(
      input: {
        writebackId: $writebackId
        claimToken: $claimToken
        status: $status
        consumerMetadata: $consumerMetadata
      }
    ) {
      result {
        id
        status
        consumerMetadata
        updatedAt
      }
    }
  }
`;

export const DOCUMENT_DELIVERY_CLAIM_QUERY = gql`
  query DocumentDeliveryClaim($writebackId: UUID!, $claimToken: UUID!) {
    documentDeliveryClaim(writebackId: $writebackId, claimToken: $claimToken)
  }
`;

export const BEGIN_DOCUMENT_DELIVERY_SUBMISSION_MUTATION = gql`
  mutation BeginDocumentDeliverySubmission(
    $writebackId: UUID!
    $claimToken: UUID!
    $state: JSON!
  ) {
    beginDocumentDeliverySubmission(
      writebackId: $writebackId
      claimToken: $claimToken
      state: $state
    )
  }
`;

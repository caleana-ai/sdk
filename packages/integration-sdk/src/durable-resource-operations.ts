import { gql } from "graphql-request";

const SUBJECT_FIELDS = gql`
  fragment SdkSubjectFields on Subject {
    id
    workspaceId
    definitionRevision
    values
    contentRevision
    createdAt
    updatedAt
    lastMeaningfulActivityAt
  }
`;

const DOCUMENT_FIELDS = gql`
  fragment SdkDocumentFields on Document {
    id
    workspaceId
    ownerResourceId
    kind
    title
    currentRevisionId
    generatedDocument {
      outputInstanceId
      configurationToken
    }
    createdAt
    updatedAt
  }
`;

export const GET_SUBJECT_DEFINITION_QUERY = gql`
  query SdkGetSubjectDefinition($workspaceId: UUID!) {
    workspaceSubjectDefinition(workspaceId: $workspaceId) {
      revision
    }
  }
`;

const TASK_FIELDS = gql`
  fragment SdkResourceTaskFields on ResourceTaskMutationResult {
    id
    title
    notes
    dueDate
    completedAt
  }
`;

export const LIST_SUBJECTS_QUERY = gql`
  query SdkListSubjects($workspaceId: UUID!, $first: Int, $after: UUID) {
    subjects(workspaceId: $workspaceId, first: $first, after: $after) {
      ...SdkSubjectFields
    }
  }
  ${SUBJECT_FIELDS}
`;
export const LIST_RESOURCE_DOCUMENTS_QUERY = gql`
  query SdkListResourceDocuments(
    $resourceId: UUID!
    $first: Int
    $after: UUID
  ) {
    resourceDocuments(resourceId: $resourceId, first: $first, after: $after) {
      ...SdkDocumentFields
    }
  }
  ${DOCUMENT_FIELDS}
`;
export const GET_DOCUMENT_QUERY = gql`
  query SdkGetDocument($documentId: UUID!) {
    document(id: $documentId) {
      ...SdkDocumentFields
    }
  }
  ${DOCUMENT_FIELDS}
`;

export const GET_SUBJECT_QUERY = gql`
  query SdkGetSubject($subjectId: UUID!) {
    subject(id: $subjectId) {
      ...SdkSubjectFields
    }
  }
  ${SUBJECT_FIELDS}
`;

export const CREATE_SUBJECT_MUTATION = gql`
  mutation SdkCreateSubject(
    $workspaceId: UUID!
    $definitionRevision: String!
    $values: JSON!
  ) {
    createSubject(
      workspaceId: $workspaceId
      definitionRevision: $definitionRevision
      values: $values
    ) {
      ...SdkSubjectFields
    }
  }
  ${SUBJECT_FIELDS}
`;

export const UPDATE_SUBJECT_MUTATION = gql`
  mutation SdkUpdateSubject(
    $subjectId: UUID!
    $definitionRevision: String!
    $values: JSON!
  ) {
    updateSubject(
      subjectId: $subjectId
      definitionRevision: $definitionRevision
      values: $values
    ) {
      ...SdkSubjectFields
    }
  }
  ${SUBJECT_FIELDS}
`;

export const LINK_SESSION_SUBJECT_MUTATION = gql`
  mutation SdkLinkSessionSubject($sessionId: UUID!, $subjectId: UUID!) {
    linkSessionSubject(input: { sessionId: $sessionId, subjectId: $subjectId }) {
      result {
        sessionId
        subjectId
        createdAt
      }
    }
  }
`;

export const UNLINK_SESSION_SUBJECT_MUTATION = gql`
  mutation SdkUnlinkSessionSubject($sessionId: UUID!, $subjectId: UUID!) {
    unlinkSessionSubject(
      input: { sessionId: $sessionId, subjectId: $subjectId }
    ) {
      result
    }
  }
`;
export const DELETE_SUBJECT_MUTATION = gql`
  mutation SdkDeleteSubject($subjectId: UUID!) {
    deleteSubject(input: { subjectId: $subjectId }) {
      result
    }
  }
`;

export const CONFIGURE_DOCUMENT_MUTATION = gql`
  mutation SdkConfigureDocument(
    $ownerResourceId: UUID!
    $title: String!
    $outputInstanceId: UUID!
    $outputDefinitionId: UUID!
    $configuredParameterValues: JSON
  ) {
    configureGeneratedDocument(
      ownerResourceId: $ownerResourceId
      title: $title
      outputInstanceId: $outputInstanceId
      outputDefinitionId: $outputDefinitionId
      configuredParameterValues: $configuredParameterValues
    ) {
      ...SdkDocumentFields
    }
  }
  ${DOCUMENT_FIELDS}
`;

export const SAVE_DOCUMENT_REVISION_MUTATION = gql`
  mutation SdkSaveDocumentRevision(
    $documentId: UUID!
    $expectedCurrentRevisionId: UUID
    $content: JSON!
    $contentSchemaId: String
    $contentSchemaVersion: String
  ) {
    saveDocumentRevision(
      documentId: $documentId
      expectedCurrentRevisionId: $expectedCurrentRevisionId
      content: $content
      contentSchemaId: $contentSchemaId
      contentSchemaVersion: $contentSchemaVersion
    ) {
      id
      documentId
      revisionNumber
      origin
      contentSchemaId
      contentSchemaVersion
      createdAt
    }
  }
`;
export const DELETE_DOCUMENT_MUTATION = gql`
  mutation SdkDeleteDocument($documentId: UUID!) {
    deleteDocument(input: { documentId: $documentId }) {
      result
    }
  }
`;
export const ADD_DOCUMENT_REFERENCE_MUTATION = gql`
  mutation SdkAddDocumentReference($resourceId: UUID!, $documentId: UUID!) {
    addDocumentReference(
      input: { resourceId: $resourceId, documentId: $documentId }
    ) {
      result {
        resourceId
        documentId
        createdAt
      }
    }
  }
`;
export const REMOVE_DOCUMENT_REFERENCE_MUTATION = gql`
  mutation SdkRemoveDocumentReference($resourceId: UUID!, $documentId: UUID!) {
    removeDocumentReference(
      input: { resourceId: $resourceId, documentId: $documentId }
    ) {
      result
    }
  }
`;

export const CREATE_RESOURCE_TASK_MUTATION = gql`
  mutation SdkCreateResourceTask(
    $ownerResourceId: UUID!
    $title: String!
    $notes: String
    $dueDate: Date
  ) {
    createResourceTask(
      ownerResourceId: $ownerResourceId
      title: $title
      notes: $notes
      dueDate: $dueDate
    ) {
      ...SdkResourceTaskFields
    }
  }
  ${TASK_FIELDS}
`;
export const UPDATE_RESOURCE_TASK_MUTATION = gql`
  mutation SdkUpdateResourceTask(
    $taskId: UUID!
    $title: String!
    $notes: String
    $dueDate: Date
  ) {
    updateResourceTask(
      taskId: $taskId
      title: $title
      notes: $notes
      dueDate: $dueDate
    ) {
      ...SdkResourceTaskFields
    }
  }
  ${TASK_FIELDS}
`;
export const SET_RESOURCE_TASK_COMPLETION_MUTATION = gql`
  mutation SdkSetResourceTaskCompletion($taskId: UUID!, $completed: Boolean!) {
    setResourceTaskCompletion(taskId: $taskId, completed: $completed) {
      ...SdkResourceTaskFields
    }
  }
  ${TASK_FIELDS}
`;
export const DELETE_RESOURCE_TASK_MUTATION = gql`
  mutation SdkDeleteResourceTask($taskId: UUID!) {
    deleteResourceTask(taskId: $taskId)
  }
`;

export const ENSURE_IMPORTED_SUBJECT_MUTATION = gql`
  mutation SdkEnsureImportedSubject(
    $integrationId: UUID!
    $expectedConfigRevision: BigInt!
    $sourceKey: String!
    $externalKey: String!
    $definitionRevision: String!
    $initialValues: JSON!
    $observationKey: String
  ) {
    ensureImportedSubject(
      integrationId: $integrationId
      expectedConfigRevision: $expectedConfigRevision
      sourceKey: $sourceKey
      externalKey: $externalKey
      definitionRevision: $definitionRevision
      initialValues: $initialValues
      observationKey: $observationKey
    ) {
      subjectId
      created
      errorCode
    }
  }
`;

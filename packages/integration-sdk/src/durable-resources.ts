import type { GraphQLClient } from "graphql-request";
import {
  GET_SUBJECT_DEFINITION_QUERY,
  ENSURE_IMPORTED_SUBJECT_MUTATION,
  CONFIGURE_DOCUMENT_MUTATION,
  DELETE_DOCUMENT_MUTATION,
  DELETE_RESOURCE_TASK_MUTATION,
  DELETE_SUBJECT_MUTATION,
  CREATE_RESOURCE_TASK_MUTATION,
  CREATE_SUBJECT_MUTATION,
  LINK_SESSION_SUBJECT_MUTATION,
  LIST_RESOURCE_DOCUMENTS_QUERY,
  LIST_SUBJECTS_QUERY,
  GET_DOCUMENT_QUERY,
  GET_SUBJECT_QUERY,
  SAVE_DOCUMENT_REVISION_MUTATION,
  SET_RESOURCE_TASK_COMPLETION_MUTATION,
  UNLINK_SESSION_SUBJECT_MUTATION,
  UPDATE_SUBJECT_MUTATION,
  UPDATE_RESOURCE_TASK_MUTATION,
  ADD_DOCUMENT_REFERENCE_MUTATION,
  REMOVE_DOCUMENT_REFERENCE_MUTATION,
} from "./durable-resource-operations.js";
import type {
  SdkGetSubjectDefinitionQuery,
  SdkGetSubjectDefinitionQueryVariables,
  SdkEnsureImportedSubjectMutation,
  SdkEnsureImportedSubjectMutationVariables,
  SdkConfigureDocumentMutation,
  SdkConfigureDocumentMutationVariables,
  SdkCreateResourceTaskMutation,
  SdkCreateResourceTaskMutationVariables,
  SdkCreateSubjectMutation,
  SdkCreateSubjectMutationVariables,
  SdkLinkSessionSubjectMutation,
  SdkLinkSessionSubjectMutationVariables,
  SdkListSubjectsQuery,
  SdkListSubjectsQueryVariables,
  SdkListResourceDocumentsQuery,
  SdkListResourceDocumentsQueryVariables,
  SdkGetDocumentQuery,
  SdkGetDocumentQueryVariables,
  SdkGetSubjectQuery,
  SdkGetSubjectQueryVariables,
  SdkSaveDocumentRevisionMutation,
  SdkSaveDocumentRevisionMutationVariables,
  SdkUnlinkSessionSubjectMutation,
  SdkUnlinkSessionSubjectMutationVariables,
  SdkUpdateSubjectMutation,
  SdkUpdateSubjectMutationVariables,
  SdkDeleteSubjectMutation,
  SdkDeleteSubjectMutationVariables,
  SdkDeleteDocumentMutation,
  SdkDeleteDocumentMutationVariables,
  SdkAddDocumentReferenceMutation,
  SdkAddDocumentReferenceMutationVariables,
  SdkRemoveDocumentReferenceMutation,
  SdkRemoveDocumentReferenceMutationVariables,
  SdkUpdateResourceTaskMutation,
  SdkUpdateResourceTaskMutationVariables,
  SdkSetResourceTaskCompletionMutation,
  SdkSetResourceTaskCompletionMutationVariables,
  SdkDeleteResourceTaskMutation,
  SdkDeleteResourceTaskMutationVariables,
} from "./types/generated.js";

export class DurableResources {
  constructor(private readonly graphqlClient: GraphQLClient) {}

  async getSubjectDefinition(workspaceId: string, options: { signal?: AbortSignal } = {}) {
    options.signal?.throwIfAborted();
    const result = await this.graphqlClient.request<
      SdkGetSubjectDefinitionQuery,
      SdkGetSubjectDefinitionQueryVariables
    >({ document: GET_SUBJECT_DEFINITION_QUERY, variables: {workspaceId}, signal: options.signal });
    options.signal?.throwIfAborted();
    return result;
  }

  ensureImportedSubject(variables: SdkEnsureImportedSubjectMutationVariables) {
    return this.graphqlClient.request<SdkEnsureImportedSubjectMutation>(
      ENSURE_IMPORTED_SUBJECT_MUTATION,
      variables,
    );
  }

  listSubjects(variables: SdkListSubjectsQueryVariables) {
    return this.graphqlClient.request<SdkListSubjectsQuery>(
      LIST_SUBJECTS_QUERY,
      variables,
    );
  }
  listResourceDocuments(variables: SdkListResourceDocumentsQueryVariables) {
    return this.graphqlClient.request<SdkListResourceDocumentsQuery>(
      LIST_RESOURCE_DOCUMENTS_QUERY,
      variables,
    );
  }
  getDocument(variables: SdkGetDocumentQueryVariables) {
    return this.graphqlClient.request<SdkGetDocumentQuery>(
      GET_DOCUMENT_QUERY,
      variables,
    );
  }
  getSubject(variables: SdkGetSubjectQueryVariables) {
    return this.graphqlClient.request<SdkGetSubjectQuery>(
      GET_SUBJECT_QUERY,
      variables,
    );
  }
  createSubject(variables: SdkCreateSubjectMutationVariables) {
    return this.graphqlClient.request<SdkCreateSubjectMutation>(
      CREATE_SUBJECT_MUTATION,
      variables,
    );
  }
  updateSubject(variables: SdkUpdateSubjectMutationVariables) {
    return this.graphqlClient.request<SdkUpdateSubjectMutation>(
      UPDATE_SUBJECT_MUTATION,
      variables,
    );
  }
  deleteSubject(variables: SdkDeleteSubjectMutationVariables) {
    return this.graphqlClient.request<SdkDeleteSubjectMutation>(
      DELETE_SUBJECT_MUTATION,
      variables,
    );
  }
  linkSessionSubject(variables: SdkLinkSessionSubjectMutationVariables) {
    return this.graphqlClient.request<SdkLinkSessionSubjectMutation>(
      LINK_SESSION_SUBJECT_MUTATION,
      variables,
    );
  }
  unlinkSessionSubject(variables: SdkUnlinkSessionSubjectMutationVariables) {
    return this.graphqlClient.request<SdkUnlinkSessionSubjectMutation>(
      UNLINK_SESSION_SUBJECT_MUTATION,
      variables,
    );
  }
  configureDocument(variables: SdkConfigureDocumentMutationVariables) {
    return this.graphqlClient.request<SdkConfigureDocumentMutation>(
      CONFIGURE_DOCUMENT_MUTATION,
      variables,
    );
  }
  saveDocumentRevision(variables: SdkSaveDocumentRevisionMutationVariables) {
    return this.graphqlClient.request<SdkSaveDocumentRevisionMutation>(
      SAVE_DOCUMENT_REVISION_MUTATION,
      variables,
    );
  }
  deleteDocument(variables: SdkDeleteDocumentMutationVariables) {
    return this.graphqlClient.request<SdkDeleteDocumentMutation>(
      DELETE_DOCUMENT_MUTATION,
      variables,
    );
  }
  addDocumentReference(variables: SdkAddDocumentReferenceMutationVariables) {
    return this.graphqlClient.request<SdkAddDocumentReferenceMutation>(
      ADD_DOCUMENT_REFERENCE_MUTATION,
      variables,
    );
  }
  removeDocumentReference(
    variables: SdkRemoveDocumentReferenceMutationVariables,
  ) {
    return this.graphqlClient.request<SdkRemoveDocumentReferenceMutation>(
      REMOVE_DOCUMENT_REFERENCE_MUTATION,
      variables,
    );
  }
  createResourceTask(variables: SdkCreateResourceTaskMutationVariables) {
    return this.graphqlClient.request<SdkCreateResourceTaskMutation>(
      CREATE_RESOURCE_TASK_MUTATION,
      variables,
    );
  }
  updateResourceTask(variables: SdkUpdateResourceTaskMutationVariables) {
    return this.graphqlClient.request<SdkUpdateResourceTaskMutation>(
      UPDATE_RESOURCE_TASK_MUTATION,
      variables,
    );
  }
  setResourceTaskCompletion(
    variables: SdkSetResourceTaskCompletionMutationVariables,
  ) {
    return this.graphqlClient.request<SdkSetResourceTaskCompletionMutation>(
      SET_RESOURCE_TASK_COMPLETION_MUTATION,
      variables,
    );
  }
  deleteResourceTask(variables: SdkDeleteResourceTaskMutationVariables) {
    return this.graphqlClient.request<SdkDeleteResourceTaskMutation>(
      DELETE_RESOURCE_TASK_MUTATION,
      variables,
    );
  }
}

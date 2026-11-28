import type { GraphQLClient } from "graphql-request"
import { CREATE_WORKSPACE_SESSION_WITH_INPUTS_MUTATION } from "./operations.js"
import { Session } from "./session.js"
import { toSessionData } from "./session-data.js"
import type { CreateSessionOptions, WorkspaceData } from "./types.js"
import type {
  CreateWorkspaceSessionWithInputsMutation,
  CreateWorkspaceSessionWithInputsMutationVariables,
} from "./types/generated.js"

export class Workspace {
  private graphqlClient: GraphQLClient
  private workspaceData: WorkspaceData

  constructor(graphqlClient: GraphQLClient, workspaceData: WorkspaceData) {
    this.graphqlClient = graphqlClient
    this.workspaceData = workspaceData
  }

  get id(): string {
    return this.workspaceData.id
  }

  async createSession({
    subjectIds = [],
    values = {},
  }: CreateSessionOptions = {}): Promise<Session> {
    const variables: CreateWorkspaceSessionWithInputsMutationVariables = {
      workspaceId: this.workspaceData.id,
      subjectIds,
      values,
    }
    const result = await this.graphqlClient.request<
      CreateWorkspaceSessionWithInputsMutation,
      CreateWorkspaceSessionWithInputsMutationVariables
    >(CREATE_WORKSPACE_SESSION_WITH_INPUTS_MUTATION, variables)

    const sessionNode =
      result.createWorkspaceSessionWithInputs?.workspaceSessionEdge?.node
    if (!sessionNode) {
      throw new Error("Failed to create Caleana session")
    }

    return new Session(this.graphqlClient, toSessionData(sessionNode))
  }
}

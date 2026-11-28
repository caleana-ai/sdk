import type { GraphQLClient } from "graphql-request"
import { FETCH_WORKSPACE_BY_ID_QUERY } from "./operations.js"
import { Workspace } from "./workspace.js"
import type {
  FetchWorkspaceByIdQuery,
  FetchWorkspaceByIdQueryVariables,
} from "./types/generated.js"

export class Workspaces {
  private graphqlClient: GraphQLClient

  constructor(graphqlClient: GraphQLClient) {
    this.graphqlClient = graphqlClient
  }

  async find(id: string): Promise<Workspace> {
    const variables: FetchWorkspaceByIdQueryVariables = { workspaceId: id }
    const result = await this.graphqlClient.request<
      FetchWorkspaceByIdQuery,
      FetchWorkspaceByIdQueryVariables
    >(FETCH_WORKSPACE_BY_ID_QUERY, variables)

    const workspace = result.workspace
    if (!workspace) {
      throw new Error(`Workspace not found for id ${id}`)
    }

    return new Workspace(this.graphqlClient, {
      id: workspace.id,
    })
  }
}

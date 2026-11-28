import type { GraphQLClient } from "graphql-request"
import { FETCH_SESSION_BY_ID_QUERY } from "./operations.js"
import { Session } from "./session.js"
import { toSessionData } from "./session-data.js"
import type {
  FetchSessionByIdQuery,
  FetchSessionByIdQueryVariables,
} from "./types/generated.js"

/** Read a governed session by its durable UUID. */
export class Sessions {
  constructor(private readonly graphqlClient: GraphQLClient) {}

  async get(id: string): Promise<Session | null> {
    const variables: FetchSessionByIdQueryVariables = { id }
    const result = await this.graphqlClient.request<
      FetchSessionByIdQuery,
      FetchSessionByIdQueryVariables
    >(FETCH_SESSION_BY_ID_QUERY, variables)
    const session = result.workspaceSession
    if (!session) return null
    return new Session(this.graphqlClient, toSessionData(session))
  }
}

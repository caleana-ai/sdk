import type { GraphQLClient } from "graphql-request"
import {
  CLEAR_DATA_UPDATE_REQUEST_MUTATION,
  REQUEST_SESSION_DATA_UPDATE_MUTATION,
  SET_SESSION_VALUES_MUTATION,
} from "./operations.js"
import { parseSessionValues } from "./session-data.js"
import type { Session as SessionData, SessionValue } from "./types.js"
import type {
  ClearDataUpdateRequestMutation,
  ClearDataUpdateRequestMutationVariables,
  RequestSessionDataUpdateMutation,
  RequestSessionDataUpdateMutationVariables,
  SetSessionValuesMutation,
  SetSessionValuesMutationVariables,
} from "./types/generated.js"

export class Session {
  private graphqlClient: GraphQLClient
  private sessionData: SessionData

  constructor(graphqlClient: GraphQLClient, sessionData: SessionData) {
    this.graphqlClient = graphqlClient
    this.sessionData = sessionData
  }

  get id(): string {
    return this.sessionData.id
  }

  get workspaceId(): string {
    return this.sessionData.workspaceId
  }

  get title(): string | null {
    return this.sessionData.title
  }

  get createdAt(): string {
    return this.sessionData.createdAt
  }

  get updatedAt(): string {
    return this.sessionData.updatedAt
  }

  get context(): string | null | undefined {
    return this.sessionData.context
  }

  get values(): Record<string, SessionValue> | null | undefined {
    return this.sessionData.values
  }

  get dataUpdateRequestedAt(): string | null | undefined {
    return this.sessionData.dataUpdateRequestedAt
  }

  get subjectIds(): string[] {
    return this.sessionData.subjectIds ?? []
  }

  async setValues(
    incoming: Record<string, SessionValue>
  ): Promise<void> {
    const existing = this.sessionData.values ?? {}
    const merged = Object.entries({ ...existing, ...incoming }).reduce<
      Record<string, SessionValue>
    >((acc, [key, value]) => {
      if (value !== null) acc[key] = value
      return acc
    }, {})

    const variables: SetSessionValuesMutationVariables = {
      id: this.id,
      values: merged,
    }
    const result = await this.graphqlClient.request<
      SetSessionValuesMutation,
      SetSessionValuesMutationVariables
    >(SET_SESSION_VALUES_MUTATION, variables)
    const updated = result?.setWorkspaceSessionValues?.workspaceSession
    if (updated) {
      this.sessionData.values = parseSessionValues(updated.values) ?? merged
      this.sessionData.updatedAt = new Date().toISOString()
    }
  }

  async clearDataUpdateRequest(): Promise<void> {
    const variables: ClearDataUpdateRequestMutationVariables = { id: this.id, expectedRequestedAt: this.sessionData.dataUpdateRequestedAt ?? null }
    const result = await this.graphqlClient.request<
      ClearDataUpdateRequestMutation,
      ClearDataUpdateRequestMutationVariables
    >(CLEAR_DATA_UPDATE_REQUEST_MUTATION, variables)
    const updated = result?.acknowledgeWorkspaceSessionRefresh?.workspaceSession
    if (updated) {
      this.sessionData.dataUpdateRequestedAt = null
    }
  }

  async requestDataUpdate(): Promise<void> {
    const variables: RequestSessionDataUpdateMutationVariables = {
      sessionId: this.id,
    }
    const result = await this.graphqlClient.request<
      RequestSessionDataUpdateMutation,
      RequestSessionDataUpdateMutationVariables
    >(REQUEST_SESSION_DATA_UPDATE_MUTATION, variables)

    const updated = result?.requestWorkspaceSessionRefresh?.workspaceSession
    if (updated) {
      this.sessionData.dataUpdateRequestedAt =
        updated.dataUpdateRequestedAt ?? null
    }
  }
}

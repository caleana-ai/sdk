import assert from "node:assert/strict"
import { test } from "node:test"
import { GraphQLClient } from "graphql-request"
import {
  CREATE_WORKSPACE_SESSION_WITH_INPUTS_MUTATION,
  FETCH_SESSION_BY_ID_QUERY,
  FETCH_SESSIONS_QUERY,
} from "./operations.js"
import { Session } from "./session.js"
import type { CreateWorkspaceSessionWithInputsMutation } from "./types/generated.js"
import { Workspace } from "./workspace.js"

test("exposes a persisted session title without an opaque subject key", () => {
  const session = new Session(new GraphQLClient("https://api.test/graphql"), {
    id: "d4574f8a-3be9-405f-9c45-fc27677bbec1",
    workspaceId: "87e11d0b-cc1f-4293-9f26-b211b7f3fdb4",
    title: "Follow-up with Taylor",
    createdAt: "2026-08-26T00:00:00.000Z",
    updatedAt: "2026-08-26T00:00:00.000Z",
    subjectIds: ["a4574f8a-3be9-405f-9c45-fc27677bbec1"],
  })
  assert.equal(session.title, "Follow-up with Taylor")
  assert.equal("subjectKey" in session, false)
  assert.deepEqual(session.subjectIds, ["a4574f8a-3be9-405f-9c45-fc27677bbec1"])
})

test("creates sessions atomically with explicit durable subject links", async () => {
  const graphqlClient = new GraphQLClient("https://api.test/graphql")
  const requests: Array<{ variables: unknown }> = []
  const result = {
    __typename: "Mutation",
    createWorkspaceSessionWithInputs: { __typename: "CreateWorkspaceSessionWithInputsPayload", workspaceSessionEdge: { __typename: "WorkspaceSessionEdge", node: {
      __typename: "WorkspaceSession",
      id: "d4574f8a-3be9-405f-9c45-fc27677bbec1", workspaceId: "87e11d0b-cc1f-4293-9f26-b211b7f3fdb4",
      sessionTitle: "Follow-up with Taylor", context: null, values: { externalReference: "case-42" },
      dataUpdateRequestedAt: null, createdAt: "2026-08-26T00:00:00.000Z", updatedAt: "2026-08-26T00:00:00.000Z",
      sessionSubjects: { __typename: "SessionSubjectConnection", nodes: [{ __typename: "SessionSubject", subjectId: "a4574f8a-3be9-405f-9c45-fc27677bbec1" }] },
    } } },
  } satisfies CreateWorkspaceSessionWithInputsMutation
  Object.defineProperty(graphqlClient, "request", { value: async <T>(_: unknown, variables: unknown): Promise<T> => { requests.push({ variables }); return result as unknown as T } })
  const session = await new Workspace(graphqlClient, { id: "87e11d0b-cc1f-4293-9f26-b211b7f3fdb4" }).createSession({
    subjectIds: ["a4574f8a-3be9-405f-9c45-fc27677bbec1"], values: { externalReference: "case-42" },
  })
  assert.equal(session.title, "Follow-up with Taylor")
  assert.deepEqual(session.values, { externalReference: "case-42" })
  assert.deepEqual(session.subjectIds, ["a4574f8a-3be9-405f-9c45-fc27677bbec1"])
  assert.deepEqual(requests, [{ variables: { workspaceId: "87e11d0b-cc1f-4293-9f26-b211b7f3fdb4", subjectIds: ["a4574f8a-3be9-405f-9c45-fc27677bbec1"], values: { externalReference: "case-42" } } }])
})

test("selects persisted titles in every SDK session read operation", () => {
  for (const operation of [FETCH_SESSIONS_QUERY, FETCH_SESSION_BY_ID_QUERY]) assert.match(operation, /sessionTitle/)
  for (const operation of [FETCH_SESSIONS_QUERY, FETCH_SESSION_BY_ID_QUERY]) assert.match(operation, /sessionSubjects/)
  assert.doesNotMatch(CREATE_WORKSPACE_SESSION_WITH_INPUTS_MUTATION, /subjectKey/)
})

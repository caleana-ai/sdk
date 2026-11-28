import assert from "node:assert/strict"
import { test } from "node:test"
import { toSessionData } from "./session-data.js"
import type { SdkWorkspaceSessionFieldsFragment } from "./types/generated.js"

const fragment = {
  __typename: "WorkspaceSession",
  id: "d4574f8a-3be9-405f-9c45-fc27677bbec1",
  workspaceId: "87e11d0b-cc1f-4293-9f26-b211b7f3fdb4",
  sessionTitle: null,
  context: null,
  values: { allergies: ["none"], nested: { count: 2, flag: true } },
  dataUpdateRequestedAt: null,
  createdAt: "2026-08-26T00:00:00.000Z",
  updatedAt: "2026-08-26T00:00:00.000Z",
  sessionSubjects: {
    __typename: "SessionSubjectConnection",
    nodes: [null, { __typename: "SessionSubject", subjectId: "a4574f8a-3be9-405f-9c45-fc27677bbec1" }],
  },
} satisfies SdkWorkspaceSessionFieldsFragment

test("maps the generated session fragment to the SDK session contract", () => {
  assert.deepEqual(toSessionData(fragment), {
    id: fragment.id,
    workspaceId: fragment.workspaceId,
    title: null,
    context: null,
    values: fragment.values,
    dataUpdateRequestedAt: null,
    createdAt: fragment.createdAt,
    updatedAt: fragment.updatedAt,
    subjectIds: ["a4574f8a-3be9-405f-9c45-fc27677bbec1"],
    envVars: {},
  })
})

test("rejects session values and timestamps that break the SDK contract", () => {
  assert.throws(() => toSessionData({ ...fragment, values: ["not", "an", "object"] }))
  assert.throws(() => toSessionData({ ...fragment, createdAt: null }), /missing createdAt/)
})

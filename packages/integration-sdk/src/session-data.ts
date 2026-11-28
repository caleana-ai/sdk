import { z } from "zod"
import type { Session as SessionData, SessionValue } from "./types.js"
import type { SdkWorkspaceSessionFieldsFragment } from "./types/generated.js"

const sessionValueSchema: z.ZodType<SessionValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(sessionValueSchema),
    z.record(sessionValueSchema),
  ]),
)

const sessionValuesSchema = z.record(sessionValueSchema).nullable()

/** The GraphQL JSON scalar is untyped; session values must be a JSON object. */
export const parseSessionValues = (
  values: unknown,
): Record<string, SessionValue> | null => sessionValuesSchema.parse(values ?? null)

// PostGraphile exposes the timestamp columns as nullable although every row is
// written with a default; a missing value is a broken read contract, not data.
const requireTimestamp = (
  value: string | null | undefined,
  { sessionId, field }: { sessionId: string; field: string },
): string => {
  if (typeof value === "string") return value
  throw new Error(`Caleana session ${sessionId} is missing ${field}`)
}

export const toSessionData = (
  session: SdkWorkspaceSessionFieldsFragment,
): SessionData => ({
  id: session.id,
  workspaceId: session.workspaceId,
  title: session.sessionTitle ?? null,
  context: session.context ?? null,
  values: parseSessionValues(session.values),
  dataUpdateRequestedAt: session.dataUpdateRequestedAt ?? null,
  createdAt: requireTimestamp(session.createdAt, {
    sessionId: session.id,
    field: "createdAt",
  }),
  updatedAt: requireTimestamp(session.updatedAt, {
    sessionId: session.id,
    field: "updatedAt",
  }),
  subjectIds: session.sessionSubjects.nodes.flatMap((node) =>
    node ? [node.subjectId] : [],
  ),
  envVars: {},
})

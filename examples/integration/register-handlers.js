/** @type {NonNullable<import("@caleana-ai/integration-sdk").IntegrationBindingListenOptions["events"]>} */
export const integrationEvents = {
  "session-created": async (session) => {
    await session.setValues({ starter: { observed: true } })
    console.log("Session context populated.")
  },
}

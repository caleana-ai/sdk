import { readHostConfig } from "./host-config.js";
import type { GraphQLClient } from "graphql-request";
import type { IntegrationBindingCommands } from "./integration-binding.js";
import {
  DESCRIBE_INTEGRATION_BINDING,
  CONNECT_INTEGRATION_BINDING,
  REGISTER_INTEGRATION_BINDING,
  READ_INTEGRATION_SETTINGS,
  UPDATE_INTEGRATION_SETTINGS,
  VERIFY_INTEGRATION_AUTHORITY,
  HEARTBEAT_INTEGRATION_BINDING,
} from "./binding-operations.js";
import {
  IntegrationSettingsStatus,
  type SdkDescribeIntegrationBindingQuery,
  type SdkDescribeIntegrationBindingQueryVariables,
  type SdkConnectIntegrationBindingMutation,
  type SdkConnectIntegrationBindingMutationVariables,
  type SdkRegisterIntegrationBindingMutation,
  type SdkRegisterIntegrationBindingMutationVariables,
  type SdkReadIntegrationSettingsQuery,
  type SdkReadIntegrationSettingsQueryVariables,
  type SdkUpdateIntegrationSettingsMutation,
  type SdkUpdateIntegrationSettingsMutationVariables,
  type SdkVerifyIntegrationAuthorityQuery,
  type SdkVerifyIntegrationAuthorityQueryVariables,
  type SdkHeartbeatIntegrationBindingMutation,
  type SdkHeartbeatIntegrationBindingMutationVariables,
} from "./types/generated.js";

/** Generated GraphQL mechanics; the binding admits responses through public schemas. */
export const createIntegrationBindingCommands = (
  client: GraphQLClient,
): IntegrationBindingCommands => ({
  describe: async (integrationId, signal) => {
    const result = await client.request<
      SdkDescribeIntegrationBindingQuery,
      SdkDescribeIntegrationBindingQueryVariables
    >({
      document: DESCRIBE_INTEGRATION_BINDING,
      variables: { integrationId },
      signal,
    });
    return result.binding;
  },
  connect: async (packet, signal) => {
    const result = await client.request<
      SdkConnectIntegrationBindingMutation,
      SdkConnectIntegrationBindingMutationVariables
    >({ document: CONNECT_INTEGRATION_BINDING, variables: packet, signal });
    return result.command?.binding;
  },
  register: async (packet, signal) => {
    const result = await client.request<
      SdkRegisterIntegrationBindingMutation,
      SdkRegisterIntegrationBindingMutationVariables
    >({ document: REGISTER_INTEGRATION_BINDING, variables: packet, signal });
    return result.command?.binding;
  },
  settings: async (integrationId, signal) => {
    const result = await client.request<
      SdkReadIntegrationSettingsQuery,
      SdkReadIntegrationSettingsQueryVariables
    >({
      document: READ_INTEGRATION_SETTINGS,
      variables: { integrationId },
      signal,
    });
    const read = result.read;
    switch (read?.status) {
      case IntegrationSettingsStatus.Available:
        if (!read.settings)
          throw new Error("Available integration settings are missing");
        return {
          status: "available",
          settings: {
            ...read.settings,
            hostConfig: readHostConfig(read.settings.hostConfig),
          },
        };
      case IntegrationSettingsStatus.Invalid:
        return { status: "invalid", revision: read.revision };
      case IntegrationSettingsStatus.Unregistered:
      case IntegrationSettingsStatus.Disabled:
      case IntegrationSettingsStatus.Unavailable:
        return { status: read.status };
      default:
        throw new Error("Invalid integration settings response");
    }
  },
  setSettings: async (packet, signal) => {
    const result = await client.request<
      SdkUpdateIntegrationSettingsMutation,
      SdkUpdateIntegrationSettingsMutationVariables
    >({ document: UPDATE_INTEGRATION_SETTINGS, variables: packet, signal });
    const settings = result.command?.settings;
    return settings
      ? { ...settings, hostConfig: readHostConfig(settings.hostConfig) }
      : undefined;
  },
  verify: async (packet, signal) => {
    const result = await client.request<
      SdkVerifyIntegrationAuthorityQuery,
      SdkVerifyIntegrationAuthorityQueryVariables
    >({ document: VERIFY_INTEGRATION_AUTHORITY, variables: packet, signal });
    return result.receipt;
  },
  heartbeat: async (integrationId, signal) => {
    const result = await client.request<
      SdkHeartbeatIntegrationBindingMutation,
      SdkHeartbeatIntegrationBindingMutationVariables
    >({
      document: HEARTBEAT_INTEGRATION_BINDING,
      variables: { integrationId },
      signal,
    });
    return result.command?.binding;
  },
});

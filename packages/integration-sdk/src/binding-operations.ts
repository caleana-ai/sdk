import { gql } from "graphql-request";

const BINDING_FIELDS = gql`
  fragment SdkIntegrationBinding on IntegrationBindingDescriptor {
    integrationId
    workspaceId
    installationId
    installationRevision
    name
    enabled
    manifest
    registration
    revision
    lastSeenAt
  }
`;
const SETTINGS_FIELDS = gql`
  fragment SdkIntegrationSettings on IntegrationSettingsSnapshot {
    integrationId
    workspaceId
    revision
    importConfigRevision
    hostConfig {
      adapterConfig
      subjectImport {
        enabled
        lookaheadHours
        pollIntervalMinutes
      }
      writeback {
        ownerKinds
        effectiveOwnerKinds
      }
    }
  }
`;

export const DESCRIBE_INTEGRATION_BINDING = gql`
  query SdkDescribeIntegrationBinding($integrationId: UUID!) {
    binding: describeIntegrationBinding(pIntegrationId: $integrationId) {
      ...SdkIntegrationBinding
    }
  }
  ${BINDING_FIELDS}
`;
export const CONNECT_INTEGRATION_BINDING = gql`
  mutation SdkConnectIntegrationBinding(
    $integrationId: UUID!
    $expectedRevision: BigInt
    $manifest: JSON!
    $registration: JSON!
  ) {
    command: connectIntegrationBinding(
      input: {
        pIntegrationId: $integrationId
        pExpectedRevision: $expectedRevision
        pManifest: $manifest
        pRegistration: $registration
      }
    ) {
      binding: result {
        ...SdkIntegrationBinding
      }
    }
  }
  ${BINDING_FIELDS}
`;
export const REGISTER_INTEGRATION_BINDING = gql`
  mutation SdkRegisterIntegrationBinding(
    $integrationId: UUID!
    $expectedRevision: BigInt
    $registration: JSON!
  ) {
    command: registerIntegrationBinding(
      input: {
        pIntegrationId: $integrationId
        pExpectedRevision: $expectedRevision
        pRegistration: $registration
      }
    ) {
      binding: result {
        ...SdkIntegrationBinding
      }
    }
  }
  ${BINDING_FIELDS}
`;
export const READ_INTEGRATION_SETTINGS = gql`
  query SdkReadIntegrationSettings($integrationId: UUID!) {
    read: readIntegrationSettings(pIntegrationId: $integrationId) {
      status
      revision
      settings {
        ...SdkIntegrationSettings
      }
    }
  }
  ${SETTINGS_FIELDS}
`;
export const UPDATE_INTEGRATION_SETTINGS = gql`
  mutation SdkUpdateIntegrationSettings(
    $integrationId: UUID!
    $expectedRevision: BigInt!
    $hostConfig: IntegrationHostConfigIntentInput!
  ) {
    command: updateIntegrationSettings(
      input: {
        pIntegrationId: $integrationId
        pExpectedRevision: $expectedRevision
        pHostConfig: $hostConfig
      }
    ) {
      settings: result {
        ...SdkIntegrationSettings
      }
    }
  }
  ${SETTINGS_FIELDS}
`;
export const VERIFY_INTEGRATION_AUTHORITY = gql`
  query SdkVerifyIntegrationAuthority(
    $integrationId: UUID!
    $operation: JSON!
  ) {
    receipt: verifyIntegrationAuthority(
      pIntegrationId: $integrationId
      pOperation: $operation
    ) {
      integrationId
      workspaceId
      installationId
      installationRevision
      revision
      enabled
      operation
      verifiedAt
    }
  }
`;
export const HEARTBEAT_INTEGRATION_BINDING = gql`
  mutation SdkHeartbeatIntegrationBinding($integrationId: UUID!) {
    command: heartbeatIntegrationBinding(
      input: { pIntegrationId: $integrationId }
    ) {
      binding: result {
        ...SdkIntegrationBinding
      }
    }
  }
  ${BINDING_FIELDS}
`;

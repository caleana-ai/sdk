import type { SdkIntegrationSettingsFragment } from "./types/generated.js";
import {
  integrationHostConfigSchema,
  type IntegrationHostConfig,
} from "@caleana-ai/integration-protocol/settings";

/** Decode only the current generated native projection, then admit domain values. */
export const readHostConfig = (
  value: SdkIntegrationSettingsFragment["hostConfig"] | undefined,
): IntegrationHostConfig => {
  if (value == null) throw new Error("Host configuration is unavailable");
  return integrationHostConfigSchema.parse({
    ...(value.adapterConfig != null
      ? { adapterConfig: value.adapterConfig }
      : {}),
    ...(value.subjectImport != null
      ? {
          subjectImport: {
            enabled: value.subjectImport.enabled,
            lookaheadHours: value.subjectImport.lookaheadHours,
            pollIntervalMinutes: value.subjectImport.pollIntervalMinutes,
          },
        }
      : {}),
    ...(value.writeback?.ownerKinds != null
      ? { writeback: { ownerKinds: value.writeback.ownerKinds } }
      : {}),
  });
};

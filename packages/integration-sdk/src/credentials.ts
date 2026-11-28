import { z } from "zod";

/** Credential syntax only. The API verifies identity, expiry and current access. */
export const clientCredentialsSchema = z.union([
  z.object({ apiKey: z.string().regex(/^api_[^\s]+$/), accessToken: z.never().optional() }),
  z.object({ accessToken: z.string().regex(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/), apiKey: z.never().optional() }),
]);
export type ClientCredentials = z.infer<typeof clientCredentialsSchema>;

export const resolveCredential = (input: ClientCredentials): string => {
  const credentials = clientCredentialsSchema.parse(input);
  return credentials.accessToken ?? credentials.apiKey;
};

import { GraphQLClient } from "graphql-request";
import { resolveCredential, type ClientCredentials } from "./credentials.js";
import { injectTraceContext } from "./trace-context.js";

export const createGraphQLClient = ({
  apiUrl,
  ...credentials
}: ClientCredentials & {
  apiUrl: string;
}): GraphQLClient => {
  return new GraphQLClient(apiUrl, {
    redirect: "error",
    headers: {
      Authorization: `Bearer ${resolveCredential(credentials)}`,
    },
    requestMiddleware: (request) => ({
      ...request,
      headers: injectTraceContext(
        Object.fromEntries(new Headers(request.headers).entries()),
      ),
    }),
  });
};

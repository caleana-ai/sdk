import { context, propagation } from "@opentelemetry/api";

/** Adds the caller's active W3C trace context, when one is registered, to outgoing API headers. */
export const injectTraceContext = (
  headers: Record<string, string>,
): Record<string, string> => {
  const traced = { ...headers };
  propagation.inject(context.active(), traced);
  return traced;
};

import { create } from "zustand";

export type NetworkErrorType =
  | "timeout"
  | "ssl"
  | "dns"
  | "unreachable"
  | "unknown"
  | null;

interface NetworkState {
  isOffline: boolean;
  lastError: string | null;
  errorType: NetworkErrorType;
  lastHealthCheck: Date | null;
  healthStatus: "ok" | "degraded" | "error" | null;
  healthResponseTime: number | null;

  setOffline: (
    offline: boolean,
    errorCode?: string,
    errorType?: NetworkErrorType,
  ) => void;
  setHealthCheck: (
    status: "ok" | "degraded" | "error",
    responseTime?: number,
  ) => void;
}

export const useNetworkStore = create<NetworkState>((set) => ({
  isOffline: false,
  lastError: null,
  errorType: null,
  lastHealthCheck: null,
  healthStatus: null,
  healthResponseTime: null,

  setOffline: (offline, errorCode, errorType) =>
    set({
      isOffline: offline,
      lastError: errorCode ?? null,
      errorType: errorType ?? null,
    }),

  setHealthCheck: (status, responseTime) =>
    set({
      healthStatus: status,
      lastHealthCheck: new Date(),
      healthResponseTime: responseTime ?? null,
    }),
}));

/**
 * Classify network error code into a human-readable type
 */
export function classifyNetworkError(
  code: string | undefined,
): NetworkErrorType {
  if (!code) return "unknown";

  // Timeout
  if (code === "ECONNABORTED" || code.includes("TIMEOUT")) return "timeout";

  // SSL/TLS errors
  if (
    code.includes("SSL") ||
    code.includes("CERT") ||
    code.includes("TLS") ||
    code === "UNABLE_TO_VERIFY_LEAF_SIGNATURE" ||
    code === "ERR_SSL_PROTOCOL_ERROR"
  ) {
    return "ssl";
  }

  // DNS errors
  if (code === "ENOTFOUND" || code.includes("DNS")) return "dns";

  // Connection refused / unreachable
  if (
    code === "ERR_NETWORK" ||
    code === "ECONNREFUSED" ||
    code === "ECONNRESET" ||
    code === "ENETUNREACH"
  ) {
    return "unreachable";
  }

  return "unknown";
}

import axios from "axios";
import { getActiveServerUrl } from "../store/useServerStore";

export interface HealthStatus {
  status: "ok" | "degraded" | "error";
  checks: {
    db: string;
    cloudinary: string;
  };
  serverUrl: string;
  responseTime: number;
}

/**
 * Check health of a specific server
 */
export async function checkHealth(
  serverUrl: string,
  timeout = 5000,
): Promise<HealthStatus> {
  const start = Date.now();
  try {
    const response = await axios.get(`${serverUrl}/health`, { timeout });
    const responseTime = Date.now() - start;
    const data = response.data;

    const logPrefix = "[Health]";
    const statusIcon = data.status === "ok" ? "✓" : "⚠";
    console.log(
      `${logPrefix} ${statusIcon} ${data.status} — ${responseTime}ms — ${serverUrl}`,
    );

    return {
      status: data.status ?? "ok",
      checks: data.checks ?? { db: "unknown", cloudinary: "unknown" },
      serverUrl,
      responseTime,
    };
  } catch (error: any) {
    const responseTime = Date.now() - start;
    const errorCode = error.code ?? "UNKNOWN";
    console.log(
      `[Health] ✗ ERROR — ${errorCode} — ${responseTime}ms — ${serverUrl}`,
    );

    return {
      status: "error",
      checks: { db: "unreachable", cloudinary: "unreachable" },
      serverUrl,
      responseTime,
    };
  }
}

/**
 * Check health of the currently active server
 */
export async function checkCurrentServer(): Promise<HealthStatus> {
  const url = getActiveServerUrl();
  return checkHealth(url);
}

/**
 * Check health of all known servers
 */
export async function checkAllServers(
  urls: string[],
): Promise<HealthStatus[]> {
  const results = await Promise.allSettled(urls.map((url) => checkHealth(url)));
  return results.map((r, i) => {
    if (r.status === "fulfilled") return r.value;
    return {
      status: "error" as const,
      checks: { db: "unreachable", cloudinary: "unreachable" },
      serverUrl: urls[i],
      responseTime: 0,
    };
  });
}

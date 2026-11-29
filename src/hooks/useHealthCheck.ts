import { useEffect, useRef } from "react";
import { AppState, AppStateStatus } from "react-native";
import { useNetworkStore } from "../store/useNetworkStore";
import { checkCurrentServer } from "../services/healthService";

/**
 * Health check hook — runs every 30 seconds while the app is in foreground.
 * Updates useNetworkStore with health status.
 * If 3 consecutive checks fail, increases interval to 60 seconds.
 */
export function useHealthCheck(intervalMs = 30000) {
  const appState = useRef(AppState.currentState);
  const failCount = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const check = async () => {
    if (appState.current !== "active") return;

    try {
      const status = await checkCurrentServer();
      useNetworkStore
        .getState()
        .setHealthCheck(status.status, status.responseTime);
      failCount.current = 0;
    } catch {
      failCount.current++;
      useNetworkStore.getState().setHealthCheck("error");
    }
  };

  useEffect(() => {
    const sub = AppState.addEventListener("change", (next: AppStateStatus) => {
      const prev = appState.current;
      appState.current = next;

      // When coming back to foreground, run an immediate check
      if (prev !== "active" && next === "active") {
        check();
      }
    });

    // Run initial check
    check();

    // Set up interval — adjust based on fail count
    const setupInterval = () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      const interval = failCount.current >= 3 ? intervalMs * 2 : intervalMs;
      intervalRef.current = setInterval(check, interval);
    };

    setupInterval();

    return () => {
      sub.remove();
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [intervalMs]);
}

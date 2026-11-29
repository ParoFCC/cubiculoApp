import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { useNetworkStore } from "../../store/useNetworkStore";

/**
 * HealthIndicator — a small colored dot in the header showing server health.
 * 🟢 Green: OK, < 2s response
 * 🟡 Yellow: OK but slow (> 2s)
 * 🔴 Red: Error or unreachable
 * ⚪ Grey: Not yet checked
 */
export function HealthIndicator() {
  const healthStatus = useNetworkStore((s) => s.healthStatus);
  const healthResponseTime = useNetworkStore((s) => s.healthResponseTime);

  const getColor = (): string => {
    if (!healthStatus) return "#9CA3AF"; // Grey (not checked yet)
    if (healthStatus === "error") return "#EF4444"; // Red
    if (healthResponseTime && healthResponseTime > 2000) return "#FBBF24"; // Yellow (slow)
    return "#22C55E"; // Green (OK)
  };

  const getTooltip = (): string => {
    if (!healthStatus) return "Verificando...";
    if (healthStatus === "error") return "Servidor no disponible";
    if (healthResponseTime) {
      return `OK — ${healthResponseTime}ms`;
    }
    return "Servidor disponible";
  };

  const color = getColor();

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => {
        try {
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          const Toast = require("react-native-toast-message").default;
          Toast.show({
            type: healthStatus === "error" ? "error" : "info",
            text1: "Estado del servidor",
            text2: getTooltip(),
          });
        } catch {
          /* ignore */
        }
      }}
      activeOpacity={0.7}
    >
      <View style={[styles.dot, { backgroundColor: color }]} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});

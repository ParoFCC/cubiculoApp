import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useServerStore, SERVERS } from "../../store/useServerStore";
import { useNetworkStore } from "../../store/useNetworkStore";
import {
  checkAllServers,
  HealthStatus,
} from "../../services/healthService";

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function ConnectionDiagnostic({ visible, onClose }: Props) {
  const [results, setResults] = React.useState<HealthStatus[]>([]);
  const [loading, setLoading] = React.useState(false);
  const serverId = useServerStore((s) => s.serverId);
  const customUrl = useServerStore((s) => s.customUrl);
  const healthStatus = useNetworkStore((s) => s.healthStatus);
  const lastHealthCheck = useNetworkStore((s) => s.lastHealthCheck);

  const runDiagnostic = React.useCallback(async () => {
    setLoading(true);
    setResults([]);

    const urls: string[] = [];
    SERVERS.forEach((s) => {
      if (s.id !== "local") urls.push(s.url);
    });
    if (customUrl) urls.push(customUrl);

    try {
      const statuses = await checkAllServers(urls);
      setResults(statuses);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [customUrl]);

  React.useEffect(() => {
    if (visible) {
      runDiagnostic();
    }
  }, [visible, runDiagnostic]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ok":
        return { icon: "check-circle", color: "#22C55E", label: "OK" };
      case "degraded":
        return { icon: "alert-circle", color: "#FBBF24", label: "Degradado" };
      default:
        return { icon: "close-circle", color: "#EF4444", label: "Error" };
    }
  };

  const copyDiagnostic = () => {
    const report = [
      "=== Diagnóstico de Conexión ===",
      `Fecha: ${new Date().toISOString()}`,
      `Servidor actual: ${serverId}`,
      "",
      "Resultados:",
      ...results.map(
        (r: HealthStatus) =>
          `• ${r.serverUrl}: ${r.status} (${r.responseTime}ms) — DB: ${r.checks.db}, Cloudinary: ${r.checks.cloudinary}`,
      ),
      "",
      `Health status: ${healthStatus ?? "N/A"}`,
      `Último check: ${lastHealthCheck?.toISOString() ?? "N/A"}`,
    ].join("\n");

    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Clipboard = require("@react-native-clipboard/clipboard");
      Clipboard.setString(report);
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Toast = require("react-native-toast-message").default;
      Toast.show({
        type: "success",
        text1: "Reporte copiado",
      });
    } catch {
      /* ignore */
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Diagnóstico de Conexión</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <MaterialCommunityIcons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#3B82F6" />
                <Text style={styles.loadingText}>Verificando servidores...</Text>
              </View>
            ) : (
              results.map((result: HealthStatus, index: number) => {
                const statusInfo = getStatusIcon(result.status);
                const isCurrentServer = result.serverUrl.includes(
                  serverId === "castcarp"
                    ? "castelancarpinteyro"
                    : serverId === "droplet"
                      ? "psic-danieladiaz"
                      : "custom",
                );

                return (
                  <View
                    key={index}
                    style={[
                      styles.serverRow,
                      isCurrentServer && styles.currentServer,
                    ]}
                  >
                    <View style={styles.serverInfo}>
                      <MaterialCommunityIcons
                        name={statusInfo.icon}
                        size={20}
                        color={statusInfo.color}
                      />
                      <View style={styles.serverDetails}>
                        <Text style={styles.serverUrl} numberOfLines={1}>
                          {result.serverUrl.replace(/https?:\/\//, "")}
                        </Text>
                        <Text style={styles.serverChecks}>
                          DB: {result.checks.db} | Cloudinary:{" "}
                          {result.checks.cloudinary}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.serverStatus}>
                      <Text
                        style={[styles.statusText, { color: statusInfo.color }]}
                      >
                        {statusInfo.label}
                      </Text>
                      <Text style={styles.responseTime}>
                        {result.responseTime}ms
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.refreshButton}
              onPress={runDiagnostic}
              disabled={loading}
            >
              <MaterialCommunityIcons name="refresh" size={18} color="#3B82F6" />
              <Text style={styles.refreshText}>Actualizar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.copyButton} onPress={copyDiagnostic}>
              <MaterialCommunityIcons name="content-copy" size={18} color="#fff" />
              <Text style={styles.copyText}>Copiar reporte</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  container: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "80%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  body: {
    padding: 16,
  },
  loadingContainer: {
    alignItems: "center",
    padding: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#6B7280",
  },
  serverRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: "#F9FAFB",
  },
  currentServer: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  serverInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 10,
  },
  serverDetails: {
    flex: 1,
  },
  serverUrl: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  serverChecks: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
  },
  serverStatus: {
    alignItems: "flex-end",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  responseTime: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 2,
  },
  footer: {
    flexDirection: "row",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    gap: 12,
  },
  refreshButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    gap: 6,
  },
  refreshText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3B82F6",
  },
  copyButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#3B82F6",
    gap: 6,
  },
  copyText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
});

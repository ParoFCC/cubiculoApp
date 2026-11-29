import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import Slider from "@react-native-community/slider";
import Toast from "react-native-toast-message";
import { useServerStore, SERVERS, ServerId } from "../../store/useServerStore";
import { useNetworkStore } from "../../store/useNetworkStore";
import { checkHealth } from "../../services/healthService";
import { IPInput } from "../../components/common/IPInput";
import { ConnectionDiagnostic } from "../../components/common/ConnectionDiagnostic";

export default function DevelopmentOptionsScreen() {
  const serverId = useServerStore((s) => s.serverId);
  const devMode = useServerStore((s) => s.devMode);
  const customUrl = useServerStore((s) => s.customUrl);
  const timeout = useServerStore((s) => s.timeout);
  const forcedServer = useServerStore((s) => s.forcedServer);
  const setServer = useServerStore((s) => s.setServer);
  const setDevMode = useServerStore((s) => s.setDevMode);
  const setCustomUrl = useServerStore((s) => s.setCustomUrl);
  const setTimeoutValue = useServerStore((s) => s.setTimeout);
  const getActiveUrl = useServerStore((s) => s.getActiveUrl);

  const healthStatus = useNetworkStore((s) => s.healthStatus);
  const healthResponseTime = useNetworkStore((s) => s.healthResponseTime);

  const [testing, setTesting] = useState(false);
  const [showDiagnostic, setShowDiagnostic] = useState(false);

  const handleTestConnection = useCallback(async () => {
    setTesting(true);
    try {
      const url = getActiveUrl();
      const status = await checkHealth(url);
      if (status.status === "ok") {
        Toast.show({
          type: "success",
          text1: "Conexión exitosa",
          text2: `${status.responseTime}ms — DB: ${status.checks.db}`,
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Conexión degradada",
          text2: `DB: ${status.checks.db}, Cloudinary: ${status.checks.cloudinary}`,
        });
      }
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Error de conexión",
        text2: error.message ?? "No se pudo conectar al servidor",
      });
    } finally {
      setTesting(false);
    }
  }, [getActiveUrl]);

  const handleServerChange = (id: ServerId) => {
    if (forcedServer) {
      Toast.show({
        type: "info",
        text1: "Servidor forzado",
        text2: "No se puede cambiar el servidor con BuildConfig override",
      });
      return;
    }
    setServer(id);
    Toast.show({
      type: "success",
      text1: "Servidor cambiado",
      text2: `Ahora usando: ${SERVERS.find((s) => s.id === id)?.label ?? id}`,
    });
  };

  const handleCustomUrlChange = (ip: string) => {
    const url = `http://${ip}:8000`;
    setCustomUrl(url);
    if (serverId === "custom") {
      // If custom is already selected, no need to change
    }
  };

  const currentUrl = getActiveUrl();

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Forced server warning */}
        {forcedServer && (
          <View style={styles.warningBanner}>
            <MaterialCommunityIcons name="lock" size={16} color="#F59E0B" />
            <Text style={styles.warningText}>
              Servidor forzado por BuildConfig: {forcedServer}
            </Text>
          </View>
        )}

        {/* Dev Mode Toggle */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="test-tube" size={20} color="#F59E0B" />
            <Text style={styles.sectionTitle}>Modo Desarrollo</Text>
          </View>
          <View style={styles.row}>
            <View style={styles.rowInfo}>
              <Text style={styles.rowLabel}>Activar modo desarrollo</Text>
              <Text style={styles.rowDescription}>
                Habilita opciones de depuración y configuración avanzada
              </Text>
            </View>
            <Switch
              value={devMode}
              onValueChange={setDevMode}
              trackColor={{ false: "#D1D5DB", true: "#FCD34D" }}
              thumbColor={devMode ? "#F59E0B" : "#9CA3AF"}
            />
          </View>
        </View>

        {/* Server Selection */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="server" size={20} color="#3B82F6" />
            <Text style={styles.sectionTitle}>Servidor</Text>
          </View>

          {SERVERS.map((server) => (
            <TouchableOpacity
              key={server.id}
              style={[
                styles.serverOption,
                serverId === server.id && styles.serverOptionActive,
                !!forcedServer && styles.serverOptionDisabled,
              ]}
              onPress={() => handleServerChange(server.id)}
              disabled={!!forcedServer}
            >
              <View
                style={[
                  styles.radio,
                  serverId === server.id && styles.radioActive,
                ]}
              >
                {serverId === server.id && <View style={styles.radioInner} />}
              </View>
              <View style={styles.serverOptionInfo}>
                <Text style={styles.serverOptionLabel}>{server.label}</Text>
                <Text style={styles.serverOptionUrl} numberOfLines={1}>
                  {server.url.replace(/https?:\/\//, "")}
                </Text>
              </View>
              <View
                style={[
                  styles.envBadge,
                  server.env === "production"
                    ? styles.envBadgeProd
                    : styles.envBadgeDev,
                ]}
              >
                <Text
                  style={[
                    styles.envBadgeText,
                    server.env === "production"
                      ? styles.envBadgeTextProd
                      : styles.envBadgeTextDev,
                  ]}
                >
                  {server.env === "production" ? "PROD" : "DEV"}
                </Text>
              </View>
            </TouchableOpacity>
          ))}

          {/* Custom Server */}
          <TouchableOpacity
            style={[
              styles.serverOption,
              serverId === "custom" && styles.serverOptionActive,
              !!forcedServer && styles.serverOptionDisabled,
            ]}
            onPress={() => handleServerChange("custom")}
            disabled={!!forcedServer}
          >
            <View
              style={[
                styles.radio,
                serverId === "custom" && styles.radioActive,
              ]}
            >
              {serverId === "custom" && <View style={styles.radioInner} />}
            </View>
            <View style={styles.serverOptionInfo}>
              <Text style={styles.serverOptionLabel}>CUSTOM</Text>
              <Text style={styles.serverOptionUrl} numberOfLines={1}>
                {customUrl ?? "No configurado"}
              </Text>
            </View>
            <View style={[styles.envBadge, styles.envBadgeCustom]}>
              <Text style={[styles.envBadgeText, styles.envBadgeTextCustom]}>
                CUSTOM
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* IP Input (when custom or local is selected) */}
        {(serverId === "custom" || serverId === "local") && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="ip-network" size={20} color="#8B5CF6" />
              <Text style={styles.sectionTitle}>IP del Servidor</Text>
            </View>
            <IPInput
              value={customUrl ?? "192.168.1.100"}
              onChange={handleCustomUrlChange}
              placeholder="100"
              label="Dirección IP"
            />
            <Text style={styles.hint}>
              Puerto fijo: 8000. La URL completa será: http://[IP]:8000
            </Text>
          </View>
        )}

        {/* Timeout Configuration */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="timer-cog" size={20} color="#10B981" />
            <Text style={styles.sectionTitle}>Timeout</Text>
          </View>
          <View style={styles.sliderContainer}>
            <Slider
              style={styles.slider}
              minimumValue={5000}
              maximumValue={60000}
              step={1000}
              value={timeout}
              onValueChange={(value) => setTimeoutValue(value as number)}
              minimumTrackTintColor="#10B981"
              maximumTrackTintColor="#D1D5DB"
              thumbTintColor="#10B981"
              disabled={!!forcedServer}
            />
            <View style={styles.sliderLabels}>
              <Text style={styles.sliderValue}>{timeout / 1000}s</Text>
              <Text style={styles.sliderRange}>5s — 60s</Text>
            </View>
          </View>
        </View>

        {/* Current Status */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="information" size={20} color="#6B7280" />
            <Text style={styles.sectionTitle}>Estado Actual</Text>
          </View>
          <View style={styles.statusCard}>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>URL activa:</Text>
              <Text style={styles.statusValue} numberOfLines={1}>
                {currentUrl}
              </Text>
            </View>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Entorno:</Text>
              <Text style={styles.statusValue}>
                {useServerStore.getState().getEnvironment()}
              </Text>
            </View>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Health:</Text>
              <View style={styles.healthStatus}>
                <View
                  style={[
                    styles.healthDot,
                    {
                      backgroundColor:
                        healthStatus === "ok"
                          ? "#22C55E"
                          : healthStatus === "error"
                            ? "#EF4444"
                            : "#9CA3AF",
                    },
                  ]}
                />
                <Text style={styles.statusValue}>
                  {healthStatus === "ok"
                    ? `OK (${healthResponseTime}ms)`
                    : healthStatus ?? "No verificado"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[styles.actionButton, styles.testButton]}
              onPress={handleTestConnection}
              disabled={testing}
            >
              {testing ? (
                <ActivityIndicator size="small" color="#3B82F6" />
              ) : (
                <MaterialCommunityIcons name="connection" size={18} color="#3B82F6" />
              )}
              <Text style={[styles.actionButtonText, styles.testButtonText]}>
                {testing ? "Probando..." : "Test Connection"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.diagnosticButton]}
              onPress={() => setShowDiagnostic(true)}
            >
              <MaterialCommunityIcons name="stethoscope" size={18} color="#8B5CF6" />
              <Text style={[styles.actionButtonText, styles.diagnosticButtonText]}>
                Diagnóstico
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.resetButton}
            onPress={() => {
              Alert.alert(
                "Restablecer configuración",
                "¿Restablecer todos los valores a los predeterminados?",
                [
                  { text: "Cancelar", style: "cancel" },
                  {
                    text: "Restablecer",
                    style: "destructive",
                    onPress: () => {
                      setServer("castcarp");
                      setCustomUrl(null);
                      setTimeoutValue(10000);
                      Toast.show({
                        type: "success",
                        text1: "Configuración restablecida",
                      });
                    },
                  },
                ],
              );
            }}
          >
            <MaterialCommunityIcons name="restore" size={18} color="#EF4444" />
            <Text style={styles.resetButtonText}>Restablecer configuración</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <ConnectionDiagnostic
        visible={showDiagnostic}
        onClose={() => setShowDiagnostic(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderWidth: 2,
    borderColor: "rgba(245, 158, 11, 0.3)",
    borderRadius: 8,
    margin: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  warningBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    color: "#92400E",
    fontWeight: "500",
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
  },
  rowInfo: {
    flex: 1,
    marginRight: 16,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
  rowDescription: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  serverOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  serverOptionActive: {
    borderColor: "#3B82F6",
    backgroundColor: "#EFF6FF",
  },
  serverOptionDisabled: {
    opacity: 0.5,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  radioActive: {
    borderColor: "#3B82F6",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#3B82F6",
  },
  serverOptionInfo: {
    flex: 1,
  },
  serverOptionLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  serverOptionUrl: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  envBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  envBadgeProd: {
    backgroundColor: "#DCFCE7",
  },
  envBadgeDev: {
    backgroundColor: "#FEF3C7",
  },
  envBadgeCustom: {
    backgroundColor: "#F3E8FF",
  },
  envBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  envBadgeTextProd: {
    color: "#166534",
  },
  envBadgeTextDev: {
    color: "#92400E",
  },
  envBadgeTextCustom: {
    color: "#6B21A8",
  },
  hint: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 8,
    fontStyle: "italic",
  },
  sliderContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
  },
  slider: {
    width: "100%",
    height: 40,
  },
  sliderLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sliderValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#10B981",
  },
  sliderRange: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  statusCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  statusLabel: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  statusValue: {
    fontSize: 13,
    color: "#111827",
    fontWeight: "600",
    flex: 1,
    textAlign: "right",
    marginLeft: 8,
  },
  healthStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  healthDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  testButton: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  diagnosticButton: {
    backgroundColor: "#F5F3FF",
    borderWidth: 1,
    borderColor: "#DDD6FE",
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  testButtonText: {
    color: "#3B82F6",
  },
  diagnosticButtonText: {
    color: "#8B5CF6",
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    gap: 8,
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#EF4444",
  },
});

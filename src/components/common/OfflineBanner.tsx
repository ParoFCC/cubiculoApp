import React from "react";
import {
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Alert,
  View,
} from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useNetworkStore } from "../../store/useNetworkStore";
import { getActiveServerUrl } from "../../store/useServerStore";

interface ErrorConfig {
  color: string;
  icon: string;
  text: string;
  suggestion: string;
}

const ERROR_CONFIGS: Record<string, ErrorConfig> = {
  unreachable: {
    color: "#DC2626",
    icon: "wifi-off",
    text: "Sin conexión al servidor",
    suggestion: "Verifica tu conexión a internet",
  },
  timeout: {
    color: "#F59E0B",
    icon: "clock-alert-outline",
    text: "Servidor lento o sin respuesta",
    suggestion: "Reintenta o usa otro servidor",
  },
  ssl: {
    color: "#F97316",
    icon: "lock-alert",
    text: "Error de certificado SSL",
    suggestion: "Cambia de servidor o contacta al administrador",
  },
  dns: {
    color: "#DC2626",
    icon: "domain-off",
    text: "Servidor no encontrado",
    suggestion: "Verifica la URL del servidor",
  },
  unknown: {
    color: "#DC2626",
    icon: "alert-circle-outline",
    text: "Error de conexión",
    suggestion: "Reintenta más tarde",
  },
};

export function OfflineBanner() {
  const isOffline = useNetworkStore((s) => s.isOffline);
  const errorType = useNetworkStore((s) => s.errorType);
  const lastError = useNetworkStore((s) => s.lastError);
  const opacity = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(opacity, {
      toValue: isOffline ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isOffline, opacity]);

  if (!isOffline) return null;

  const config = ERROR_CONFIGS[errorType ?? "unknown"];

  const handlePress = () => {
    Alert.alert(
      config.text,
      `${config.suggestion}\n\nDetalles:\n• Código: ${lastError ?? "desconocido"}\n• Tipo: ${errorType ?? "desconocido"}\n• Servidor: ${getActiveServerUrl()}`,
      [
        { text: "Cerrar" },
        {
          text: "Copiar diagnóstico",
          onPress: () => {
            try {
              // eslint-disable-next-line @typescript-eslint/no-var-requires
              const Clipboard = require("@react-native-clipboard/clipboard");
              const diagnostic = [
                `Error: ${config.text}`,
                `Código: ${lastError ?? "desconocido"}`,
                `Tipo: ${errorType ?? "desconocido"}`,
                `Servidor: ${getActiveServerUrl()}`,
                `Fecha: ${new Date().toISOString()}`,
              ].join("\n");
              Clipboard.setString(diagnostic);
              // eslint-disable-next-line @typescript-eslint/no-var-requires
              const Toast = require("react-native-toast-message").default;
              Toast.show({
                type: "success",
                text1: "Diagnóstico copiado",
              });
            } catch {
              /* ignore */
            }
          },
        },
      ],
    );
  };

  return (
    <Animated.View style={[styles.banner, { backgroundColor: config.color, opacity }]}>
      <TouchableOpacity
        style={styles.inner}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons name={config.icon} size={14} color="#fff" />
        <View style={styles.textContainer}>
          <Text style={styles.text}>{config.text}</Text>
          <Text style={styles.suggestion}>{config.suggestion}</Text>
        </View>
        <Text style={styles.tapHint}>Toca para diagnóstico</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {},
  inner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 8,
  },
  textContainer: {
    flex: 1,
  },
  text: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  suggestion: {
    color: "#fff",
    fontSize: 10,
    opacity: 0.85,
    marginTop: 1,
  },
  tapHint: {
    color: "#fff",
    fontSize: 9,
    opacity: 0.6,
    fontWeight: "500",
  },
});

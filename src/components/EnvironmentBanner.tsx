import React from "react";
import {
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
} from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useServerStore } from "../store/useServerStore";

const ENV_CONFIG = {
  development: {
    bg: "#FEF3C7",
    text: "#92400E",
    border: "#F59E0B",
    label: "DESARROLLO",
    icon: "test-tube",
  },
  local: {
    bg: "#DBEAFE",
    text: "#1E40AF",
    border: "#3B82F6",
    label: "LOCAL",
    icon: "home-variant",
  },
  custom: {
    bg: "#F3E8FF",
    text: "#6B21A8",
    border: "#A855F7",
    label: "PERSONALIZADO",
    icon: "cog",
  },
  production: {
    bg: "transparent",
    text: "transparent",
    border: "transparent",
    label: "",
    icon: "",
  },
} as const;

export function EnvironmentBanner() {
  const env = useServerStore((s) => s.getEnvironment());
  const url = useServerStore((s) => s.getActiveUrl());
  const opacity = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(opacity, {
      toValue: env === "production" ? 0 : 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [env, opacity]);

  if (env === "production") return null;

  const config = ENV_CONFIG[env];
  const displayUrl = url.replace(/https?:\/\//, "").replace(/\/$/, "");

  const handlePress = () => {
    Alert.alert(
      `Entorno: ${config.label}`,
      `URL: ${url}\n\nEste banner indica que NO estás en producción.`,
      [
        { text: "OK" },
        {
          text: "Copiar URL",
          onPress: () => {
            try {
              // eslint-disable-next-line @typescript-eslint/no-var-requires
              const Clipboard = require("@react-native-clipboard/clipboard");
              Clipboard.setString(url);
              // eslint-disable-next-line @typescript-eslint/no-var-requires
              const Toast = require("react-native-toast-message").default;
              Toast.show({
                type: "success",
                text1: "URL copiada",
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
    <Animated.View style={[styles.banner, { backgroundColor: config.bg, opacity }]}>
      <TouchableOpacity
        style={styles.inner}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons
          name={config.icon}
          size={14}
          color={config.text}
        />
        <Text style={[styles.label, { color: config.text }]}>
          {config.label}
        </Text>
        <Text style={[styles.url, { color: config.text }]} numberOfLines={1}>
          {displayUrl}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4,
    paddingHorizontal: 12,
    gap: 6,
  },
  label: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  url: {
    fontSize: 10,
    fontWeight: "400",
    opacity: 0.7,
    flexShrink: 1,
  },
});

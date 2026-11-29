import React from "react";
import { View, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider as PaperProvider, MD3LightTheme } from "react-native-paper";
import Toast from "react-native-toast-message";
import RootNavigator from "./src/navigation/index";
import toastConfig from "./src/components/ToastConfig";
import { OfflineBanner } from "./src/components/common/OfflineBanner";
import { ApiUrlBanner } from "./src/components/common/ApiUrlBanner";
import { EnvironmentBanner } from "./src/components/EnvironmentBanner";
import { HealthIndicator } from "./src/components/common/HealthIndicator";
import { useHealthCheck } from "./src/hooks/useHealthCheck";

const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#5C35D9",
    secondary: "#03A9F4",
  },
};

function AppContent() {
  // Start health check every 30 seconds
  useHealthCheck(30000);

  return (
    <View style={styles.container}>
      {/* Health indicator in top-right corner */}
      <View style={styles.healthIndicatorContainer}>
        <HealthIndicator />
      </View>

      {/* Environment banner (only visible in non-production) */}
      <EnvironmentBanner />

      {/* Offline banner (only visible when connection fails) */}
      <OfflineBanner />

      {/* Legacy API URL banner */}
      <ApiUrlBanner />

      {/* Main app content */}
      <RootNavigator />

      {/* Toast notifications */}
      <Toast config={toastConfig} position="top" topOffset={60} />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <AppContent />
      </PaperProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  healthIndicatorContainer: {
    position: "absolute",
    top: 44, // Below status bar
    right: 0,
    zIndex: 1000,
  },
});

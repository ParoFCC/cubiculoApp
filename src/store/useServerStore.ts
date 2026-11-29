/**
 * Server selection store — persisted in MMKV so the choice survives app restarts.
 * Supports toggling between production servers, local, and custom URLs.
 * Easter egg: tap logo 5 times to activate dev mode.
 */
import { create } from "zustand";
import { MMKV } from "react-native-mmkv";
import { Platform } from "react-native";

const mmkv = new MMKV({ id: "cubículo-storage" });
const KEY_SERVER = "selected_server";
const KEY_DEV_MODE = "dev_mode";
const KEY_CUSTOM_URL = "custom_url";
const KEY_TIMEOUT = "request_timeout";

// Try to read BuildConfig for forced server (Android only)
function getForcedServer(): string | null {
  if (Platform.OS === "android") {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { default: Config } = require("react-native-config");
      const forced = Config?.FORCED_SERVER_URL;
      if (forced && forced.length > 0) return forced;
    } catch {
      // BuildConfig not available (Expo, iOS, etc.)
    }
  }
  return null;
}

function isDevModeEnabled(): boolean {
  if (Platform.OS === "android") {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { default: Config } = require("react-native-config");
      return Config?.DEV_MODE_ENABLED === "true";
    } catch {
      return true; // Default to enabled if we can't read config
    }
  }
  return true;
}

export const SERVERS = [
  {
    id: "castcarp",
    label: "PROD SSL",
    url: "https://cubiculo-api.castelancarpinteyro.com",
    color: "#14532d",
    textColor: "#d1fae5",
    env: "production" as const,
  },
  {
    id: "droplet",
    label: "PROD SSL 2",
    url: "https://cubiculo.psic-danieladiaz.com",
    color: "#1e3a5f",
    textColor: "#bfdbfe",
    env: "production" as const,
  },
  {
    id: "local",
    label: "LOCAL",
    url: "http://192.168.1.100:8000",
    color: "#1e40af",
    textColor: "#dbeafe",
    env: "development" as const,
  },
] as const;

export type ServerId = (typeof SERVERS)[number]["id"] | "custom";
export type Environment = "production" | "development" | "local" | "custom";

function loadSaved(): ServerId {
  const saved = mmkv.getString(KEY_SERVER);
  if (
    saved === "castcarp" ||
    saved === "droplet" ||
    saved === "local" ||
    saved === "custom"
  ) {
    return saved as ServerId;
  }
  return "castcarp";
}

interface ServerState {
  serverId: ServerId;
  devMode: boolean;
  customUrl: string | null;
  forcedServer: string | null;
  timeout: number;
  tapCount: number;
  lastTapTime: number;

  setServer: (id: ServerId) => void;
  setDevMode: (enabled: boolean) => void;
  setCustomUrl: (url: string | null) => void;
  setTimeout: (ms: number) => void;
  incrementTapCount: () => void;
  resetTapCount: () => void;
  getActiveUrl: () => string;
  getEnvironment: () => Environment;
  getAllServerUrls: () => string[];
}

export const useServerStore = create<ServerState>((set, get) => ({
  serverId: loadSaved(),
  devMode: loadSaved() !== "castcarp" || isDevModeEnabled(),
  customUrl: mmkv.getString(KEY_CUSTOM_URL) ?? null,
  forcedServer: getForcedServer(),
  timeout: Number(mmkv.getString(KEY_TIMEOUT)) || 10000,
  tapCount: 0,
  lastTapTime: 0,

  setServer: (id) => {
    mmkv.set(KEY_SERVER, id);
    set({ serverId: id });
  },

  setDevMode: (enabled) => {
    mmkv.set(KEY_DEV_MODE, enabled ? "true" : "false");
    set({ devMode: enabled });
  },

  setCustomUrl: (url) => {
    if (url) {
      mmkv.set(KEY_CUSTOM_URL, url);
    } else {
      mmkv.delete(KEY_CUSTOM_URL);
    }
    set({ customUrl: url });
  },

  setTimeout: (ms) => {
    mmkv.set(KEY_TIMEOUT, String(ms));
    set({ timeout: ms });
  },

  incrementTapCount: () => {
    const now = Date.now();
    const state = get();
    let newCount = state.tapCount;

    // Reset if more than 3 seconds since last tap
    if (now - state.lastTapTime > 3000) {
      newCount = 0;
    }

    newCount += 1;

    if (newCount >= 5) {
      // Easter egg activated!
      set({ tapCount: 0, lastTapTime: now, devMode: true });
      mmkv.set(KEY_DEV_MODE, "true");
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const Toast = require("react-native-toast-message").default;
        Toast.show({
          type: "info",
          text1: "Modo desarrollo activado",
          text2: "Opciones de desarrollo disponibles",
        });
      } catch {
        /* ignore */
      }
    } else {
      set({ tapCount: newCount, lastTapTime: now });
    }
  },

  resetTapCount: () => {
    set({ tapCount: 0 });
  },

  getActiveUrl: () => {
    const state = get();

    // 1. Forced server from BuildConfig (highest priority)
    if (state.forcedServer && state.forcedServer.length > 0) {
      return state.forcedServer;
    }

    // 2. Dev mode with custom URL
    if (state.devMode && state.customUrl && state.serverId === "custom") {
      return state.customUrl;
    }

    // 3. Local server
    if (state.serverId === "local") {
      const localServer = SERVERS.find((s) => s.id === "local");
      return localServer?.url ?? "http://192.168.1.100:8000";
    }

    // 4. Production servers
    const server = SERVERS.find((s) => s.id === state.serverId);
    return server?.url ?? SERVERS[0].url;
  },

  getEnvironment: () => {
    const state = get();

    if (state.forcedServer && state.forcedServer.length > 0) {
      // Check if forced server is production
      const isProd = SERVERS.some(
        (s) => s.env === "production" && s.url === state.forcedServer,
      );
      return isProd ? "production" : "custom";
    }

    if (state.serverId === "custom") return "custom";
    if (state.serverId === "local") return "local";
    if (state.serverId === "castcarp" || state.serverId === "droplet") {
      return "production";
    }
    return "development";
  },

  getAllServerUrls: () => {
    const state = get();
    const urls: string[] = [];

    // Add production servers
    SERVERS.forEach((s) => {
      if (s.id !== "local") urls.push(s.url);
    });

    // Add local if configured
    if (state.serverId === "local") {
      const localServer = SERVERS.find((s) => s.id === "local");
      if (localServer) urls.push(localServer.url);
    }

    // Add custom if set
    if (state.customUrl) urls.push(state.customUrl);

    return urls;
  },
}));

export function getActiveServer() {
  const state = useServerStore.getState();
  const url = state.getActiveUrl();
  const server = SERVERS.find((s) => s.url === url);
  return server ?? { id: "custom", label: "CUSTOM", url, color: "#6b21a8", textColor: "#f3e8ff", env: "custom" as const };
}

export function getActiveServerUrl(): string {
  return useServerStore.getState().getActiveUrl();
}

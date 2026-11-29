import axios, {
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from "axios";
import { storage } from "../utils/storage";
import {
  getActiveServerUrl,
  useServerStore,
} from "../store/useServerStore";
import { classifyNetworkError } from "../store/useNetworkStore";

// BASE_URL is now dynamic — read from useServerStore at request time.
export function getBaseUrl(): string {
  return getActiveServerUrl();
}
/** @deprecated use getBaseUrl() — kept for existing imports */
export const BASE_URL: string = getBaseUrl();

// Network error codes that indicate connectivity issues
const NETWORK_ERROR_CODES = new Set([
  "ERR_NETWORK",
  "ECONNABORTED",
  "ERR_BAD_RESPONSE",
  "ECONNREFUSED",
  "ENOTFOUND",
  "ECONNRESET",
  "ENETUNREACH",
  "ERR_SSL_PROTOCOL_ERROR",
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
  "CERT_HAS_EXPIRED",
  "ERR_CERT_DATE_INVALID",
]);

const api: AxiosInstance = axios.create({
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// ── Request interceptor: attach access token + cubiculo id ──────────────────
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  // Dynamically set baseURL so server toggling works without restarting the app
  config.baseURL = getActiveServerUrl();

  // Apply configurable timeout from store
  const store = useServerStore.getState();
  config.timeout = store.timeout;

  const token = storage.getAccessToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Attach selected cubiculo — imported lazily to avoid circular deps
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { useCubiculoStore } = require("../store/useCubiculoStore");
    const cubiculo = useCubiculoStore.getState().selectedCubiculo;
    if (cubiculo && config.headers) {
      config.headers["X-Cubiculo-Id"] = cubiculo.id;
    }
  } catch {
    // store not yet initialized, skip
  }
  return config;
});

// ── Response interceptor: refresh token on 401 + network error detection ────
let isRefreshing = false;
let failedQueue: {
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
}[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response: AxiosResponse) => {
    // Clear offline flag on successful response
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { useNetworkStore } = require("../store/useNetworkStore");
      useNetworkStore.getState().setOffline(false);
    } catch {
      /* ignore */
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Network error detection — expanded to catch SSL, timeout, DNS, etc.
    if (!error.response && error.code && NETWORK_ERROR_CODES.has(error.code)) {
      const errorType = classifyNetworkError(error.code);
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const { useNetworkStore } = require("../store/useNetworkStore");
        useNetworkStore.getState().setOffline(true, error.code, errorType);
      } catch {
        /* ignore */
      }
    }

    // Any error that DID reach the server clears the offline flag
    if (error.response) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const { useNetworkStore } = require("../store/useNetworkStore");
        useNetworkStore.getState().setOffline(false);
      } catch {
        /* ignore */
      }
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      // Never try to refresh for auth endpoints themselves
      if (originalRequest.url?.startsWith("/auth/")) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = storage.getRefreshToken();
        const { data } = await axios.post(
          `${getActiveServerUrl()}/auth/refresh`,
          { refresh_token: refreshToken },
        );
        storage.setAccessToken(data.access_token);
        processQueue(null, data.access_token);
        originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        storage.clear();
        // Notify the user before clearing — import Toast lazily to avoid circular deps
        try {
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          const Toast = require("react-native-toast-message").default;
          Toast.show({
            type: "error",
            text1: "Sesión expirada",
            text2: "Vuelve a iniciar sesión.",
          });
        } catch {
          /* ignore if Toast not mounted */
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default api;

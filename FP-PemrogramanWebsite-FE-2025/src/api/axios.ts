import axios, { type AxiosInstance } from "axios";
import { useAuthStore } from "@/store/useAuthStore";

const baseURL = import.meta.env.VITE_API_URL;

if (!baseURL) {
  // Helpful warning for developers: missing VITE_API_URL will cause requests to go
  // to the dev server origin instead of the backend and commonly looks like "register fails".
  // Ask the developer to create a `.env` with `VITE_API_URL=http://localhost:4000`.
  // We don't throw here to avoid breaking the app in production-like builds, but
  // logging makes the problem much easier to spot.
  // eslint-disable-next-line no-console
  console.warn(
    '[api] VITE_API_URL is not set — network requests will be sent to the web origin.\n' +
      'Create a .env with VITE_API_URL=http://localhost:4001 and restart the dev server.',
  );
}

const api: AxiosInstance = axios.create({
  baseURL,
  timeout: 10000,
});

// Log configured baseURL so it's easy to confirm requests go to the intended backend
// (appears in browser console when app loads).
// eslint-disable-next-line no-console
console.info('[api] configured baseURL ->', baseURL || '(not set)');

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (err) => Promise.reject(err),
);

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const { logout } = useAuthStore.getState();
      logout();
      window.location.href = "/login";
    }
    return Promise.reject(err);
  },
);

export default api;

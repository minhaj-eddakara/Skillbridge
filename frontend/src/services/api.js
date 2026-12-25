import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("sb_access_token") || localStorage.getItem("sb_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original?._retry && !original?.url?.includes("/auth/login")) {
      const refresh = localStorage.getItem("sb_refresh_token");
      if (refresh) {
        original._retry = true;
        try {
          const { data } = await axios.post(`${API_BASE_URL}/auth/refresh/`, { refresh });
          if (data.access) {
            localStorage.setItem("sb_access_token", data.access);
            if (data.refresh) localStorage.setItem("sb_refresh_token", data.refresh);
            original.headers.Authorization = `Bearer ${data.access}`;
            return api(original);
          }
        } catch {
          localStorage.removeItem("sb_access_token");
          localStorage.removeItem("sb_refresh_token");
        }
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.detail ||
    err?.message ||
    fallback
  );
}

export default api;

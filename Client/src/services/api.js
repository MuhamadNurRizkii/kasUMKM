import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// Request Interceptor: sisipkan token dari localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor: normalisasi error dan handle 401
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response ? error.response.status : null;
    const responseData = error.response ? error.response.data : null;

    // Handle 401 Unauthorized: token expired atau invalid
    if (status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // Redirect ke login jika bukan di halaman auth
      const currentPath = window.location.pathname;
      if (currentPath !== "/login" && currentPath !== "/register" && currentPath !== "/") {
        window.location.href = "/login";
      }
    }

    // Normalisasi format error message
    let errorMessage = "Terjadi kesalahan pada sistem.";
    if (responseData) {
      if (Array.isArray(responseData.errors) && responseData.errors.length > 0) {
        errorMessage = responseData.errors.join(", ");
      } else if (responseData.message) {
        errorMessage = responseData.message;
      }
    } else if (error.message) {
      errorMessage = error.message;
    }

    const normalizedError = new Error(errorMessage);
    normalizedError.status = status;
    normalizedError.data = responseData;

    return Promise.reject(normalizedError);
  },
);

export default api;

// frontend/src/utils/api.js
import axios from 'axios';

// 1. Create an isolated axios instance pointing to your backend
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// 2. Automated Request Interceptor: Injects the token into every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      // Clean up any accidental wrapper quotes left by browser local storage engines
      const cleanToken = token.replace(/^["']|["']$/g, '');

      // Inject the standardized header layout string expected by auth.js middleware
      config.headers.Authorization = `Bearer ${cleanToken}`;
    }

    // Allow multipart/form-data boundary to be set automatically when sending FormData
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    return config;
  },
  (error) => {
    console.error("❌ Outbound Request Interceptor Breakdown:", error);
    return Promise.reject(error);
  }
);

// 3. Automated Response Interceptor: Catches errors and handles session expiration
api.interceptors.response.use(
  (response) => {
    // Optional: Log successful data streams to make tracking 204/304 status codes easier
    if (response.status === 204) {
      console.info(`ℹ️ API Response [204 No Content] for path: ${response.config.url}`);
    }
    return response;
  },
  (error) => {
    const { response, config } = error;

    // Rich Telemetry Logging: Pinpoints exactly which URL path is throwing the error (e.g., /cart)
    console.error(
      `📡 API Error Encountered on [${config?.method?.toUpperCase()}] ${config?.url} -> Status: ${response?.status || 'Network Error'}`
    );

    if (response && response.status === 401) {
      // 🧠 FORTIFIED: Prevents redirect loops if the user is already sitting on the login screen
      if (window.location.pathname !== '/login') {
        console.warn("Session token rejected by backend security shield. Logging out...");

        // Clear out expired memory nodes
        localStorage.removeItem('token');
        localStorage.removeItem('user_node');

        // Force return to login screen
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;
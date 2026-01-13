import axios from "axios";

// ⚠️ URL de tunnel générée automatiquement
export const API_URL = "http://192.168.11.222:3000"; // Fallback local IP
// export const API_URL = "https://e02988bab7a763.lhr.life"; // Ancien tunnel (mort?)


const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
    "Bypass-Tunnel-Reminder": "true",
  }
});

export const register = (userData) => api.post("/auth/register", userData);
export const login = (credentials) => api.post("/auth/login", credentials);
export const addStepRecord = (record) => api.post("/api/record", record);
export const getHistory = (userId) => api.get(`/api/history/${userId}`);

export default api;

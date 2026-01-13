import axios from 'axios';
import { Platform } from 'react-native';
import { getToken } from './storage';

// ------------------------------------------------------------------
// IMPORTANT : Remplacez l'IP ci-dessous par l'IP de votre ordinateur
// si vous testez sur un appareil physique (ex: 192.168.1.15)
// Pour Android Emulator, gardez 10.0.2.2.
// Pour iOS Simulator, gardez localhost.
// ------------------------------------------------------------------
// ⚠️ URL de tunnel générée automatiquement
export const API_URL = "http://192.168.11.222:3000"; // Fallback local IP
// export const API_URL = "https://e02988bab7a763.lhr.life";



const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
        'Bypass-Tunnel-Reminder': 'true',
    },
});

api.interceptors.request.use(async (config) => {
    const token = await getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const authApi = {
    register: (data: any) => api.post('/auth/register', data),
    login: (data: any) => api.post('/auth/login', data),
};

export const stepApi = {
    recordStep: (data: any) => api.post('/api/record', data),
    getHistory: (userId: number) => api.get(`/api/history/${userId}`),
    getToday: (userId: number) => api.get(`/api/today/${userId}`),
};

export default api;

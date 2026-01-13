import axios from "axios";

// Remplacer par ton backend réel si tu en as
const API = axios.create({
  baseURL: "https://ton-backend-api.com/api",
});

export const register = (user) => API.post("/auth/register", user);
export const login = (user) => API.post("/auth/login", user);
export const getHistory = (userId) => API.get(`/steprecord/${userId}`);
export const addStepRecord = (record) => API.post("/steprecord/add", record);

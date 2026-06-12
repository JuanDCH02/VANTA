// Instancia central de axios. La baseURL sale de la variable de entorno
// VITE_API_URL (definila en Frontend/.env), con fallback al backend local.
import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' },
});

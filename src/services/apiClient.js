import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://proyecto-idgs9-v1.onrender.com/api';
const APP_TOKEN = process.env.EXPO_PUBLIC_API_APP_TOKEN || 'utr-idgs9-equipo-a2-e5c8c68e1ca5dad6c7185308';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'x-api-token': APP_TOKEN,
  },
});

apiClient.interceptors.request.use(async (config) => {
  try {
    const userToken = await SecureStore.getItemAsync('user_token');
    if (userToken) config.headers.Authorization = `Bearer ${userToken}`;
  } catch (e) {
    console.warn('Error leyendo token:', e);
  }
  return config;
}, (error) => Promise.reject(error));

export default apiClient; 
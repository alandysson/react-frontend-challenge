import axios, { type AxiosInstance } from 'axios';
import { env } from '@/shared/config/env';

export const tmdbClient: AxiosInstance = axios.create({
  baseURL: env.VITE_TMDB_BASE_URL,
  timeout: 10_000,
  headers: {
    Accept: 'application/json',
    Authorization: `Bearer ${env.VITE_TMDB_TOKEN}`,
  },
  params: {
    language: 'pt-BR',
  },
});

tmdbClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      const message =
        (error.response?.data as { status_message?: string } | undefined)?.status_message ??
        error.message;
      return Promise.reject(new Error(message));
    }
    return Promise.reject(error);
  },
);

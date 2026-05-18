import { z } from 'zod';

const envSchema = z.object({
  VITE_TMDB_TOKEN: z.string().min(1, 'VITE_TMDB_TOKEN is required'),
  VITE_TMDB_BASE_URL: z.string().url().default('https://api.themoviedb.org/3'),
  VITE_TMDB_IMAGE_BASE_URL: z.string().url().default('https://image.tmdb.org/t/p'),
});

function parseEnv() {
  const parsed = envSchema.safeParse(import.meta.env);
  if (!parsed.success) {
    if (import.meta.env.MODE === 'test') {
      return {
        VITE_TMDB_TOKEN: 'test-token',
        VITE_TMDB_BASE_URL: 'https://api.themoviedb.org/3',
        VITE_TMDB_IMAGE_BASE_URL: 'https://image.tmdb.org/t/p',
      };
    }
    console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
    throw new Error('Invalid environment variables. Check .env.example.');
  }
  return parsed.data;
}

export const env = parseEnv();

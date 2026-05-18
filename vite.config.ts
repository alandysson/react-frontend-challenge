/// <reference types="vitest" />
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { tanstackRouter } from '@tanstack/router-plugin/vite';

export default defineConfig({
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
    }),
    react(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    css: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.d.ts',
        'src/**/*.test.{ts,tsx}',
        'src/**/__tests__/**',
        'src/**/__mocks__/**',
        'src/**/index.ts',
        'src/main.tsx',
        'src/routeTree.gen.ts',
        'src/app/**',
        'src/routes/**',
        'src/pages/**',
        'src/widgets/**',
        'src/shared/ui/**',
        'src/shared/api/**',
        'src/shared/config/**',
        'src/shared/lib/test-utils.tsx',
        'src/shared/lib/hooks/use-intersection-observer.ts',
        'src/entities/**/api/dto.ts',
        'src/entities/**/api/genres-api.ts',
        'src/entities/**/api/movies-api.ts',
        'src/entities/**/ui/**',
        'src/entities/**/model/types.ts',
        'src/features/**/model/types.ts',
        'src/features/**/types.ts',
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80,
      },
    },
  },
});

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";
// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        // standalone static page: no React, no site bundle, its own load order
        estate: resolve(import.meta.dirname, "demo/estate/index.html"),
      },
    },
  },
});

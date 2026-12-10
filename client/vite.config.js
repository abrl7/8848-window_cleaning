import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
    // In development, API calls go to the Express server.
    proxy: { "/api": "http://localhost:4000" },
    // The dev server may only read files the React app needs. Without this, Vite will serve
    // any file in the whole project (server code, uploaded customer photos) at /@fs/...
    fs: {
      allow: [
        path.resolve(import.meta.dirname),
        path.resolve(import.meta.dirname, "../shared"),
        path.resolve(import.meta.dirname, "../node_modules"),
      ],
    },
  },
});

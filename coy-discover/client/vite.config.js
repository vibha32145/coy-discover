import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // /api/feed -> http://localhost:4000/api/feed
      "/api": "http://localhost:4000",
    },
  },
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// WS connects directly to the Spring Boot signaling server at runtime,
// so no dev proxy is needed here.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});

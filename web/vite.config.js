import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In the Base44 sandbox the preview reaches the dev server through a proxy
// host whose id changes, so allow the sandbox's host domain explicitly.
// Without BASE44_PREVIEW_MODE=1 the dev server keeps Vite's default hosts.
const previewMode = process.env.BASE44_PREVIEW_MODE === "1";
const sandboxDomain = process.env.BASE44_SANDBOX_HOST_DOMAIN;

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
    allowedHosts:
      previewMode && sandboxDomain ? [`.${sandboxDomain}`] : undefined,
    proxy: {
      "/api": {
        target: process.env.API_URL || "http://api:8000",
        changeOrigin: true,
      },
    },
  },
});

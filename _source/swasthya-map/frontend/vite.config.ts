import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "url";

// `npm run dev` -> full app with the Python backend.
// `npm run build:pages` -> static website for GitHub Pages, written to /docs at the repo root.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  base: mode === "pages" ? "./" : "/",
  build: mode === "pages" ? { outDir: "../../docs", emptyOutDir: true } : {},
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: {
    port: 3000,
    proxy: {
      "/api": { target: "http://localhost:8001", changeOrigin: true },
    },
  },
}));

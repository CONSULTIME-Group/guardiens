import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
  resolve: {
    alias: [
      // Les tests montent les composants dans un MemoryRouter de react-router-dom.
      { find: "@/lib/router-compat", replacement: path.resolve(__dirname, "./src/test/router-compat-rrd.ts") },
      { find: "@", replacement: path.resolve(__dirname, "./src") },
    ],
  },
});

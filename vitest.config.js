import { defineConfig } from "vitest/config";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    environment: "happy-dom",
    globals: true,
    setupFiles: ["./tests/setup.js"],
    include: ["lib/js/**/*.{test,tests}.js"],
    exclude: ["node_modules", "dist", "site", ".gemini"],
  },
  resolve: {
    alias: {
      "@Lib": path.resolve(__dirname, "lib"),
    },
  },
});


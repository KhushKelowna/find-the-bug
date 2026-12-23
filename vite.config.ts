import { defineConfig } from "vitest/config";

// Relative asset paths, so the build works on GitHub Pages and on any other static host.
export default defineConfig({
  base: "./",
  test: { include: ["src/**/*.test.ts"], environment: "node" },
});

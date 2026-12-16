import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config.ts";

process.env.TZ = "Europe/Paris";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      include: ["src/**/*.test.{ts,tsx}"],
      setupFiles: ["./src/tests/setup.ts"],
      env: {
        VITE_PB_URL: "http://127.0.0.1:8090",
        VITE_ALLOW_TEST_EMAILS: "false",
      },
      unstubEnvs: true,
      restoreMocks: true,
      coverage: {
        provider: "v8",
        include: ["src/**/*.{ts,tsx}"],
        exclude: [
          "src/tests/**",
          "src/**/*.test.{ts,tsx}",
          "src/**/*.d.ts",
          "src/shared/types/**",
          "src/main.tsx",
        ],
        reporter: ["text", "html"],
      },
    },
  }),
);

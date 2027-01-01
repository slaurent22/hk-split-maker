import { execSync } from "node:child_process";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

function gitVersion(): string {
  try {
    return execSync("git describe --always", { encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
}

export default defineConfig(() => {
  process.env.VITE_GIT_VERSION = gitVersion();

  return {
    build: {
      sourcemap: true,
    },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
    server: {
      port: 8080,
    },
  };
});

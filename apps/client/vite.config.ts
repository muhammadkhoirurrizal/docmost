import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import * as path from "path";

export const envPath = path.resolve(process.cwd(), "..", "..");

export default defineConfig(({ mode }) => {
  const {
    APP_URL,
    FILE_UPLOAD_SIZE_LIMIT,
    FILE_IMPORT_SIZE_LIMIT,
    DRAWIO_URL,
    CLOUD,
    SUBDOMAIN_HOST,
    COLLAB_URL,
    BILLING_TRIAL_DAYS,
    POSTHOG_HOST,
    POSTHOG_KEY,
  } = loadEnv(mode, envPath, "");

  return {
    define: {
      "process.env": {
        APP_URL,
        FILE_UPLOAD_SIZE_LIMIT,
        FILE_IMPORT_SIZE_LIMIT,
        DRAWIO_URL,
        CLOUD,
        SUBDOMAIN_HOST,
        COLLAB_URL,
        BILLING_TRIAL_DAYS,
        POSTHOG_HOST,
        POSTHOG_KEY,
      },
      APP_VERSION: JSON.stringify(process.env.npm_package_version),
    },
    plugins: [react()],
    resolve: {
      alias: {
        "@": "/src",
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes("node_modules")) return;

            if (
              id.includes("/react/") ||
              id.includes("/react-dom/") ||
              id.includes("/react-router") ||
              id.includes("/scheduler/")
            ) {
              return "vendor-react";
            }
            if (id.includes("/@mantine/")) {
              return "vendor-mantine";
            }
            if (
              id.includes("/@tiptap/") ||
              id.includes("/prosemirror-") ||
              id.includes("/@hocuspocus/") ||
              id.includes("/yjs/") ||
              id.includes("/y-prosemirror/") ||
              id.includes("/y-indexeddb/")
            ) {
              return "vendor-editor";
            }
            if (id.includes("/@excalidraw/")) {
              return "vendor-excalidraw";
            }
            if (id.includes("/highlight.js/") || id.includes("/lowlight/")) {
              return "vendor-highlight";
            }
            if (id.includes("/emoji-mart/") || id.includes("/@emoji-mart/")) {
              return "vendor-emoji";
            }
            if (id.includes("/katex/")) {
              return "vendor-katex";
            }
            if (
              id.includes("/@dnd-kit/") ||
              id.includes("/react-dnd/") ||
              id.includes("/react-arborist/")
            ) {
              return "vendor-dnd";
            }
          },
        },
      },
    },
    server: {
      port: 3100,
      proxy: {
        "/api": {
          target: APP_URL,
          changeOrigin: false,
        },
        "/socket.io": {
          target: APP_URL,
          ws: true,
          rewriteWsOrigin: true,
        },
        "/collab": {
          target: APP_URL,
          ws: true,
          rewriteWsOrigin: true,
        },
      },
    },
  };
});

import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: true,
    lib: {
      entry: {
        "background/index": resolve(__dirname, "src/background/index.ts"),
        "content/index": resolve(__dirname, "src/content/index.ts"),
        "popup/index": resolve(__dirname, "src/popup/popup.ts"),
      },
      formats: ["es"],
    },
    rollupOptions: {
      output: {
        entryFileNames: "[name].js",
      },
    },
  },
  resolve: {
    alias: {
      "@workbench/types": resolve(__dirname, "../../packages/types/src"),
      "@workbench/sdk-bridge": resolve(
        __dirname,
        "../../packages/sdk-bridge/src",
      ),
    },
  },
});

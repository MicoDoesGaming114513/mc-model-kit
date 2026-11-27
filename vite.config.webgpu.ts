import { defineConfig } from "vite";
import { resolve } from "node:path";

// 可选入口：`mc-model-kit/webgpu`。
// 只有选择 WebGPU 的调用方才会加载这份代码（含 three 的 WebGPU/TSL 部分），
// 主入口仍然保持纯 WebGL2、零额外体积。
export default defineConfig({
  base: "./",
  build: {
    lib: {
      entry: resolve(__dirname, "src/webgpu.ts"),
      formats: ["es"],
      fileName: () => "mc-model-kit-webgpu.js",
    },
    rollupOptions: {
      external: ["three", "three/webgpu"],
    },
    copyPublicDir: false,
    emptyOutDir: false,
    sourcemap: true,
  },
});

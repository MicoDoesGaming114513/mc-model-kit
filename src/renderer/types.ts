import type { WebGLRenderer } from "three";
import type { WebGPURenderer } from "three/webgpu";

/**
 * 本库可直接驱动的渲染器实例。
 *
 * - `THREE.WebGLRenderer`：经典 WebGL2 后端。
 * - `three/webgpu` 的 `WebGPURenderer`：优先 WebGPU，不可用时自动回退到内置的 WebGL2 后端。
 *
 * 两个类都来自同一份 `three.core.js`，因此场景、几何体、材质可以共用。
 */
export type ViewerRenderer = WebGLRenderer | WebGPURenderer;

/** 实际生效的渲染后端（注意 WebGPURenderer 也可能运行在 WebGL2 上）。 */
export type RendererBackend = "webgpu" | "webgl";

/** 读取渲染器真正使用的后端。 */
export function resolveRendererBackend(renderer: ViewerRenderer): RendererBackend {
  const backend = (renderer as any)?.backend;
  if (backend?.isWebGLBackend) return "webgl";
  if (backend?.isWebGPUBackend) return "webgpu";
  if ((renderer as any)?.isWebGPURenderer) return "webgpu";
  return "webgl";
}

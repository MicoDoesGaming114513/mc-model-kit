import { WebGPURenderer } from "three/webgpu";
import type { RendererBackend } from "./renderer/types";

export { WebGPURenderer };

export interface WebGPURendererOptions {
  /** 目标画布；不传时由渲染器自行创建。 */
  canvas?: HTMLCanvasElement;
  /** MSAA 抗锯齿，默认开启（等价 4x）。 */
  antialias?: boolean;
  /** 画布透明通道，默认开启。 */
  alpha?: boolean;
  /** 覆盖 MSAA 采样数。 */
  samples?: number;
  powerPreference?: "low-power" | "high-performance";
  /** 强制走 WebGL2 后端，便于对比或排障。 */
  forceWebGL?: boolean;
}

export interface CreatedRenderer {
  renderer: WebGPURenderer;
  /** 实际生效的后端；请求 WebGPU 但环境不支持时会是 `"webgl"`。 */
  backend: RendererBackend;
  /** 是否发生了 WebGPU → WebGL2 回退。 */
  fellBack: boolean;
  /** 回退原因（来自浏览器抛出的错误消息）。 */
  fallbackReason?: string;
}

/**
 * 探测当前浏览器是否真的能用 WebGPU。
 *
 * 只检查 `navigator.gpu` 不够：部分浏览器暴露了 API 但拿不到 adapter。
 */
export async function isWebGPUAvailable(): Promise<boolean> {
  if (typeof navigator === "undefined") return false;
  const gpu = (navigator as any).gpu;
  if (!gpu || typeof gpu.requestAdapter !== "function") return false;
  try {
    const adapter = await gpu.requestAdapter();
    return !!adapter;
  } catch {
    return false;
  }
}

/**
 * 创建 `three/webgpu` 的 WebGPURenderer。
 *
 * 即使环境不支持 WebGPU，也会自动回退到它内置的 WebGL2 后端，
 * 因此调用方只需要看 `backend` 判断实际结果，不必自己写 try/catch。
 */
export async function createWebGPURenderer(
  options: WebGPURendererOptions = {},
): Promise<CreatedRenderer> {
  const supported = await isWebGPUAvailable();
  const renderer = new WebGPURenderer({
    canvas: options.canvas,
    antialias: options.antialias ?? true,
    alpha: options.alpha ?? true,
    samples: options.samples,
    powerPreference: options.powerPreference,
    forceWebGL: options.forceWebGL ?? false,
  });

  // WebGPU 的 device / swapchain 是异步初始化的；render() 之前必须 await init()。
  // WebGPU 不可用时会自动切换到内置 WebGL2 后端。
  await renderer.init();

  const backend = (renderer as any).backend;
  const effective: RendererBackend = backend?.isWebGLBackend ? "webgl" : "webgpu";
  const fellBack = effective === "webgl";
  return {
    renderer,
    backend: effective,
    fellBack,
    fallbackReason: fellBack
      ? supported
        ? "WebGPU 初始化失败，已回退到 WebGL2 后端"
        : "当前环境不支持 WebGPU，已回退到 WebGL2 后端"
      : undefined,
  };
}

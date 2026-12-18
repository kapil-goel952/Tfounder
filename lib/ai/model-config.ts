export const REQUIREMENT_MODEL_CONFIG = {
  id: "onnx-community/Qwen2.5-0.5B-Instruct",
  displayName: "Qwen2.5-0.5B-Instruct",
  runtime: "@huggingface/transformers@4.3.2",
  webgpuDtype: "q4f16",
  wasmDtype: "q4",
  approximateDownload: {
    webgpu: "483 MB",
    wasm: "786 MB",
  },
} as const;

# Browser AI model integration

## Current candidate

- Model: \`onnx-community/Qwen2.5-0.5B-Instruct\`
- Runtime: Transformers.js 4.3.2
- Execution: client-side, in a dedicated Web Worker
- Acceleration: WebGPU with Q4F16 first; WASM Q4 fallback
- Approximate first-download sizes: 483 MB (Q4F16) and 786 MB (Q4)
- Model cache: browser cache enabled

## Request flow

1. The browser worker loads the model from Hugging Face.
2. The model converts the prompt into the versioned requirement contract.
3. The main thread validates the complete response with \`validateRequirementExtraction\`.
4. The requirement adapter maps the validated fields to structured search constraints.
5. The deterministic recommender applies catalogue filters and ranking.
6. If load, inference, parsing, or validation fails, the UI runs the legacy deterministic search.

The prompt is task data. Model output cannot introduce product names, vendors, URLs, prices, ratings, or rankings.

## Limitations and release gate

The model is an initial integration candidate, not a proven accuracy choice. The 26 labelled prompts in \`data/ai-evaluation/cases.json\` are reference expectations, not model measurements. Run a model benchmark and test on representative Windows, macOS, Android and iOS browsers before public launch.

The initial model download is substantial. Device memory, browser support, network speed and WebGPU availability affect the experience. CPU/WASM inference may be slow. The model is not downloaded with the application bundle and requires a first-time network download.

No prompt is sent to a ToolCompass inference server by this browser-only integration. The model and runtime are fetched from third-party hosting; review applicable hosting, model and runtime licences and deployment policies before production.

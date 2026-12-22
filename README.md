# ToolCompass

**Find the right solution. Not just another tool.**

ToolCompass is a software and digital-solution discovery platform. Describe the outcome you want, compare suitable products, and understand their trade-offs before choosing.

## What it helps discover
- AI assistants, models and model APIs
- Developer tools, platforms and infrastructure
- Open-source software and libraries
- Design, productivity and business applications
- Automation and other digital workflows

## Discovery modes
### Browse the catalogue
Explore products by category without writing a prompt or depending on an AI model.

### Describe your task
Standard search is the default: it runs the deterministic recommendation engine against the curated catalogue and does not download an AI model. An optional experimental browser-AI mode can use Qwen2.5-0.5B-Instruct to extract a structured description of your goal and constraints before the same deterministic engine ranks the catalogue. Browser AI is opt-in because its first download is large and inference can be slow or memory-intensive on lower-powered devices.

### Compare recommendations
Select up to three results and compare product type, pricing model, free-tier availability, open-source status, supported platforms, deployment options, skill level, strengths and limitations side by side. Comparison values are catalogue summaries, not independent product-test results.

### Start from a common need
Choose a curated task such as building a free portfolio, studying from documents, testing an API, or setting up an app backend. Each shortcut runs the standard deterministic matcher against the same catalogue; it does not trigger a model download. These are editorial starting points, not popularity rankings or usage statistics.

## Recommendation principles
- Task fit matters more than popularity.
- Pricing and open-source licensing are represented separately.
- Recommendations expose strengths, limitations and official links.
- Match scores are relevance estimates, not quality ratings.
- Unknown or unverified details should be labelled rather than guessed.
- The core discovery experience does not require a paid AI inference API.
- Requirement extraction runs in the visitor's browser; prompts are not sent to a ToolCompass inference server.

## Browser AI requirement extraction

The optional integration candidate is Qwen2.5-0.5B-Instruct through Transformers.js and ONNX Runtime Web. It is not required for the standard search experience. WebGPU is attempted first, with a WASM fallback. Model weights are downloaded from Hugging Face and cached by the browser; the first download is large (approximately 483 MB for the WebGPU quantization or 786 MB for the WASM quantization). An internet connection is required for the initial download.

The model extracts requirements only. It cannot create product recommendations or catalogue facts. Its output is validated against `lib/ai/requirements.ts` before the deterministic recommender receives it. If model loading, inference, or validation fails, ToolCompass falls back to the existing deterministic search.

The model choice and output quality are provisional. The 26 labelled cases in `data/ai-evaluation/cases.json` are reference expectations, not measured model accuracy. Benchmark the model and test browser compatibility before treating AI extraction as production-ready.

Run the browser AI in a modern browser with WebGPU where available. WASM/CPU fallback is supported but may be slow on lower-powered devices.

## Current project status
The project is an early-stage prototype. The catalogue is curated and finite; it is not a live index of every available product. Pricing, plan limits, features and regional availability can change, so check the linked official sources before making a purchase or deployment decision.

See [the catalogue guide](data/CATALOGUE_GUIDE.md) for the data model, pricing semantics and evidence policy. The curated starting prompts live in [data/common-needs.ts](data/common-needs.ts).

Additional project guidance:
- [Search evaluation cases and review procedure](data/search-evaluation/README.md)
- [Catalogue entry research template](data/catalogue-entry-template.md)
- [Privacy and data-flow notes](docs/PRIVACY_AND_DATA_FLOW.md)
- [MVP release readiness checklist](docs/MVP_RELEASE_CHECKLIST.md)
- [Security hardening review](docs/SECURITY_REVIEW.md)
- [Vulnerability disclosure policy](SECURITY.md)

The search evaluation prompts in `data/search-evaluation/cases.json` are human-authored regression targets. They are not a measured benchmark or an exact ranking contract.

## Run locally
Requirements: Node.js and npm.
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Kubernetes learning lab

The repository includes a local Kubernetes learning setup for ToolCompass. It is intended for learning Pods, Deployments, Services, probes, logs and rollouts on Minikube; it is not a public production deployment. See [the Kubernetes learning lab](docs/KUBERNETES_LEARNING.md) for prerequisites, architecture and guided PowerShell commands. The lab uses a small container image because Kubernetes runs container images.

## Useful commands
```bash
npm run dev       # Start the development server
npm run build     # Create a production build
npm run start     # Serve the production build
npm run lint      # Run ESLint
npm run catalogue:check
npm run search:test
npm run search:evaluation:test
npm run common-needs:test
npm run security:config:test
npm run security:audit
npm run ai:requirements:test
npm run ai:evaluation:check
npm run ai:adapter:test
```

## Project structure
```
app/                  Next.js App Router pages and global styles
data/catalogue.ts     Curated product catalogue
data/common-needs.ts Curated task shortcuts
data/CATALOGUE_GUIDE.md
lib/catalogue-types.ts
lib/recommendations.ts
lib/ai/                 Requirement schema, browser client and adapter
public/ai/              Browser model worker
scripts/                Validation, security, and regression test commands
k8s/                    Local Kubernetes manifests for the learning lab
Dockerfile              Production-mode container image for the Kubernetes lab
```

## Technology
- Next.js
- React
- TypeScript
- Tailwind CSS

## Current limitations
- Optional requirement extraction uses a provisional browser model; extraction accuracy and device compatibility still need benchmarking.
- The recommendation engine remains deterministic and catalogue-bound, not an LLM-powered product reasoning system.
- First-time model downloads are large and browser memory/performance vary by device.
- Catalogue coverage and evidence depth vary by entry.
- Prices and plan limits are not synchronised live.
- User reviews, popularity signals and community submissions are not part of ranking.
- Recommendation quality still needs systematic evaluation against real user prompts.

## Contributing
Before adding or editing an entry, read the catalogue guide. Prefer official product, pricing, documentation and licence pages. Keep IDs stable, avoid unsupported claims, and document uncertainty.

---

Built to make digital discovery simpler.
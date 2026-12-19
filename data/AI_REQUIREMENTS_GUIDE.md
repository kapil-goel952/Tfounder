# AI requirement extraction contract

Schema version: **1.0**

The canonical TypeScript contract and runtime validator live together in `lib/ai/requirements.ts`. Do not create parallel requirement schemas elsewhere in the repository.

## Responsibility boundary

- The optional browser-run model converts a user's natural-language request into structured requirements.
- The deterministic catalogue matcher remains responsible for eligibility, filtering, ranking, and product facts.
- The model must never generate tool names, vendor names, product URLs, prices, ratings, popularity claims, or recommendation scores.
- Unknown information must remain `unknown`; the model must not infer a hard constraint from a weak hint.
- Every explicit hard constraint should retain a short evidence quote from the user's request where possible.
- A preference is not a hard constraint unless the user clearly makes it mandatory.
- Ask a clarification question only when an unresolved ambiguity could materially change eligible recommendations.

## Canonical contract

- `schemaVersion`: versioned contract identifier.
- `status`: `ready` or `needs_clarification`.
- `goal`: concise description of the desired outcome.
- `taskTypes`: stable intent identifiers that can be mapped to catalogue intents.
- `constraints`: budget, multiple platforms, open-source status, and deployment modes. Set-like constraints preserve include/exclude lists, strictness, and evidence.
- `preferences`: coding comfort, expertise, required/preferred/excluded capabilities, and supported priority values.
- `clarification`: only material questions; its `needed` flag must agree with the question list and status.
- `assumptions`: explicit low-risk assumptions, never fabricated product facts.

## Important semantics

- `free_only` and `free_or_freemium` are different. Never collapse them.
- `openSource: required` is a hard constraint; `preferred` is a soft preference.
- Multiple included or excluded platforms/deployment modes must be preserved.
- Included and excluded values cannot overlap for the same set constraint.
- Required, preferred, and excluded capabilities must remain separate.
- Evidence is a short quote or faithful span from the user's request, not a model explanation.
- Unsupported fields and enum values are rejected by the runtime validator.

## Evaluation dataset

The human-labelled evaluation dataset is stored in `data/ai-evaluation/cases.json`. Each case contains a natural-language prompt and a complete expected requirement object. The labels are reference expectations for testing extraction quality, not training data and not proof that any model is accurate.

Run:

- `npm run ai:requirements:test` — validates the schema contract and invalid-output handling.
- `npm run ai:evaluation:check` — validates the evaluation dataset structure and every expected output against the canonical schema.

The evaluation set covers straightforward requests, strict and soft budgets, multiple platforms, open-source preferences, deployment constraints, capabilities, and ambiguous/conflicting prompts.

## Current browser integration

The first integration candidate is `onnx-community/Qwen2.5-0.5B-Instruct`, loaded through Transformers.js `4.3.2` in a dedicated browser Web Worker. WebGPU uses the `q4f16` quantization when available; the worker falls back to WASM with `q4`. Approximate model downloads are 483 MB and 786 MB respectively. Browser caching is enabled, but the first visit still requires an internet connection and a substantial download.

The worker returns JSON only. The main thread validates it with `validateRequirementExtraction` before the recommendation adapter maps it into the deterministic catalogue recommender. Model output is never trusted as product data. On model, runtime, parsing, or validation failure, the UI falls back to the existing rule-based search.

This model/runtime is an initial integration candidate, not a validated final selection. The 26 evaluation cases are human-labelled reference targets and do not demonstrate model accuracy. Benchmark field-level extraction quality, WebGPU/WASM compatibility, memory use, latency, and real-device behaviour before production launch.

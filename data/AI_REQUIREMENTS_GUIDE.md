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

No AI model has been selected or validated by this work. Model/runtime benchmarking comes after the evaluation cases are reviewed and agreed upon.

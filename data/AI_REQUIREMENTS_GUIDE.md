# AI requirement extraction contract

Schema version: **1.0**

This contract defines the structured output expected from an optional, browser-run language model. It does not select or recommend products.

## Responsibility boundary

- The model converts a user's natural-language request into structured requirements.
- The deterministic catalogue matcher remains responsible for eligibility, filtering, ranking, and product facts.
- The model must never generate tool names, vendor names, product URLs, prices, ratings, popularity claims, or recommendation scores.
- Unknown information must remain `unknown`; the model must not infer a hard constraint from a weak hint.
- Every hard constraint should retain a short verbatim evidence quote from the user's request where possible.
- A preference is not a hard constraint unless the user clearly makes it mandatory.
- Ask a clarification question only when an unresolved ambiguity could materially change eligible recommendations.

## Output contract

The TypeScript contract lives in `lib/ai-requirements.ts`.

- `schemaVersion`: versioned contract identifier.
- `status`: `ready` or `needs_clarification`.
- `goal`: concise description of the desired outcome.
- `taskTypes`: stable intent identifiers that can be mapped to catalogue intents.
- `constraints`: budget, platform, open-source, and deployment requirements. Each includes strictness and evidence.
- `preferences`: coding comfort, expertise, capability requirements, exclusions, and priorities.
- `clarification`: only material questions; `needed` must agree with the question list.
- `assumptions`: explicit low-risk assumptions, never fabricated facts.

## Important semantics

- `free_only` and `free_or_freemium` are different. Do not collapse them.
- `openSource: required` is a hard constraint; `preferred` is a ranking preference.
- Multiple included or excluded platforms must be preserved. Do not reduce them to one platform.
- Required, preferred, and excluded capabilities must remain separate.
- Evidence is a short quote or faithful span from the user's request, not a model explanation.

## Validation and tests

Run `npm run ai:requirements:test` to test the runtime validator. The validator checks structure and supported enum values; it does not prove that an extraction is semantically correct.

The next milestone is an evaluation set of varied prompts with human-reviewed expected JSON, followed by model/runtime benchmarking. No model has been selected or validated by this schema change.

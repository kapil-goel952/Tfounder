# Deterministic search evaluation

This folder contains a small regression set of natural-language prompts for reviewing ToolCompass catalogue matching. The cases are executed against the real deterministic recommendation engine by `npm run search:evaluation:test`.

## Dataset

`cases.json` currently covers eleven representative tasks across website building, developer workflows, research, design, collaboration, security, and data.

Each case records:

- a stable case ID and category;
- a realistic user prompt;
- the intent the matcher is expected to recognize;
- the explicit budget, platform, and preference controls;
- one or more catalogue entries that should be considered relevant (except deliberate no-match cases);
- a review note describing the important behaviour.

Candidate IDs are **not** an exact ranking contract. More than one product can be suitable, and ranking may legitimately change as catalogue evidence or scoring changes.

## Review procedure

For each case:

1. Run the prompt with the listed controls.
2. Confirm the expected intent is recognized by the matching rules.
3. Check that candidate products are present when their catalogue metadata supports the task.
4. Verify strict constraints: budget, platform, open-source preference, and any required capabilities.
5. Read each displayed explanation and confirm it is supported by the product's actual catalogue fields.
6. Record unexpected results, missing candidates, and false positives before changing synonyms or scoring.

Also test at least one paraphrase for each changed intent. A matcher that works only for the exact wording in this file is not ready.

## Important limitations

- These cases are a starter regression set, not a statistically representative benchmark.
- Expected candidates are human-authored review targets, not measured relevance labels from users.
- The set does not prove model accuracy or product quality.
- Do not optimize ranking solely to make these ten prompts pass.
- Add new cases when a real user request exposes a repeatable gap, and preserve the original prompt that revealed it.

## Suggested next step

Once the search engine has a stable test harness, convert these cases into automated checks for intent recognition, hard-constraint enforcement, candidate recall, and explanation correctness. Keep ranking-quality evaluation separate from basic schema and catalogue validation.


## Run the automated evaluation

From the repository root:

```bash
npm run search:evaluation:test
```

The test imports `getRecommendations()` directly and checks:

- expected intent detection for each labelled prompt;
- presence of each expected catalogue candidate in the returned results;
- open-source, budget, single-platform and multi-platform restrictions;
- required and excluded capability constraints;
- result uniqueness, score validity, explanation presence, and descending score order;
- abstention for a deliberately unsupported request;
- total matching time against a configurable local execution budget.

The default matcher-time budget is 2,000 ms for the complete dataset. To override it in PowerShell for a slower environment:

```powershell
$env:SEARCH_EVALUATION_MAX_MS = "5000"
npm run search:evaluation:test
Remove-Item Env:SEARCH_EVALUATION_MAX_MS
```

This measures the deterministic matcher only. It does not include page loading, React rendering, network latency, or optional browser-AI model initialization.

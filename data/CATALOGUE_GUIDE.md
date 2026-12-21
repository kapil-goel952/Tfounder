# ToolCompass catalogue v2

Research snapshot: **13 December 2026**. This is the first expanded application catalogue, not a claim that every listed product has a fully completed due-diligence profile.

## What is in the catalogue

- 51 records across 13 categories.
- Records include consumer apps, hosted SaaS, developer infrastructure, APIs, individual hosted AI models, open-source software, and ML frameworks.
- Stable id values are used by recommendation and alternative links.
- The data is currently held in data/catalogue.ts and typed by lib/catalogue-types.ts.

## Record fields

| Field | Meaning |
|---|---|
| id | Stable kebab-case product identifier. Do not change after publication without a migration. |
| name, vendor | Canonical display name and provider/maintainer. |
| productType | What the entry actually is: application, API, model, framework, platform, etc. |
| category, subcategory | Browse taxonomy used to group entries. |
| description | Task-oriented summary, not a vendor slogan. |
| url, pricingUrl | Official product and pricing/reference pages. |
| pricing | Broad cost model: Free, Freemium, Paid, Usage-based, Open source, or Mixed. |
| pricingDetails | Human-readable plan and billing caveats. Exact prices belong here only when checked on an official page. |
| hasFreePlan | Whether the hosted product has an actual no-cost access tier. This is not the same as open-source software or a temporary trial. |
| openSource | True only where the product itself is distributed under an open-source licence. Source-available/fair-code products must not be marked true. |
| selfHostable | Whether a local/self-managed deployment is a meaningful supported option. |
| platforms | Supported access/runtime surfaces used by the current platform filter. |
| deployment | Deployment shape such as hosted, desktop-app, mobile-app, cloud-api, self-hosted, or library. |
| expertise | Approximate onboarding/technical level, not product quality. |
| intents | Stable kebab-case user tasks that the product can support. |
| capabilities | Stable functional capability tags; avoid marketing adjectives. |
| inputs, outputs | Input and deliverable modalities or formats. |
| audiences | Typical roles/groups. These are descriptive and do not affect ranking yet. |
| tags | Search vocabulary, including common user language and synonyms. |
| bestFor | Concrete fit statements used by the matcher and shown as guidance. |
| strengths, limitations | Concise trade-offs to support informed choice. |
| alternatives | IDs of other entries in this catalogue. Keep these references resolvable. |
| sourceUrls | Official pages used as evidence starting points. |
| lastVerified | ISO date when the source snapshot was checked; null means it still needs review. |
| evidenceNote | Scope/caveat for the evidence and verification state. |

## Pricing semantics

- **Free**: a product/service with a no-cost access path and no paid licence required for the described basic workflow.
- **Freemium**: a hosted free tier exists but meaningful limits or paid upgrades apply.
- **Paid**: paid subscription/service is required for the described use; a temporary trial is not a free plan.
- **Usage-based**: billable use is metered (for example, tokens, tasks, requests, compute, or storage).
- **Open source**: no software licence subscription, but self-hosting, compute, backup, or support can still cost money.
- **Mixed**: materially different modes exist (for example, free self-hosted edition plus paid hosted service).

For user filters, **Free only** accepts entries whose pricing profile is exactly Free; a Freemium or Mixed product does not qualify merely because it has a free tier. **Free or freemium** accepts Free entries plus Freemium/Mixed entries explicitly marked with a free plan. An Open source licence is a separate dimension and does not automatically mean hosted use or infrastructure has zero cost.

Never infer an INR amount from a USD/EUR price. Preserve the source currency and billing cadence. GST, regional taxes, seat requirements, credits, usage caps, trials, and future scheduled price changes must be recorded explicitly when verified. A plan price without its unit/billing period is not a usable price.

## Recommendation behaviour in v2

The current engine is deterministic and runs locally; it does not call an LLM or paid inference API.

1. Explicit budget and platform controls are applied as filters.
2. Commonly stated constraints in free text (for example, "without spending money", "free tool", "open source", "offline") are interpreted as preliminary constraints/preferences.
3. The task is mapped to a small set of intent phrases.
4. Remaining products are compared using intent overlap, relevant term/capability overlap, exact best-fit phrases, and optional preference alignment.
5. The displayed score is only a relative rule-based relevance estimate. It is not a quality rating, benchmark score, popularity score, or guarantee.

Popularity and adoption are deliberately not used as ranking boosts. No adoption metrics are included in this first code release because they need independent, dated evidence and a dedicated evidence table.

## Evidence and freshness policy

- lastVerified: null means the item should be treated as a baseline catalogue candidate; feature, pricing, licence, and regional claims must be rechecked before production recommendations.
- A date indicates that the linked official source snapshot was reviewed for the fields described in evidenceNote; it does not mean prices are live-synced.
- Display official product and pricing links. Do not describe a plan as free simply because a trial is offered.
- Recheck volatile plan details at least quarterly and model IDs/deprecation notices more frequently.
- Remove or mark deprecated records when an official retirement notice is published.
- Prefer official product, pricing, API, licence, and security pages for claims; use independent reviews/benchmarks only as separately attributed evidence.

## Known v2 gaps

This catalogue is useful for wiring the discovery experience and testing task-to-tool matching, but it is not yet a complete market database. Several entries have official URLs recorded while exact current prices, quotas, privacy controls, export behaviour, security certifications, and India availability remain marked for follow-up. Do not advertise this release as a comprehensive or fully verified 60–100-product research database.

Before public launch, create normalized plan/evidence records, verify every product's licensing and pricing from source pages, test every capability tag against real product documentation, and add representative user-prompt evaluation tests.
## Catalogue summary metrics

The UI's catalogue summary distinguishes **open-source licensing** from **free hosted access**. The open-source count reflects the licence status of the software; the free-access count includes only records marked Free or records with an explicitly declared no-cost hosted plan. An open-source licence alone does not imply that a hosted service, compute, storage, or support is free.

## Matching evaluation checklist

When changing intent phrases, synonyms, filters, or scoring, manually test at least one plain-language request and one alternate phrasing for each affected intent. Include constrained prompts (free-only, open-source, platform-specific), ambiguous prompts, and requests that should return no strong match. Check that a result's explanation corresponds to the fields that actually contributed to its score. Do not tune the matcher against a single example prompt.

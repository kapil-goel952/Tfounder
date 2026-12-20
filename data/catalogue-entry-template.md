# Catalogue entry contribution template

Use this template when researching a new product for `data/catalogue.ts`. It is a research checklist, not a ready-to-paste TypeScript object.

## Identity and scope

- **Canonical product name:**
- **Vendor / maintainer:**
- **Product type:** (application, API, model, framework, library, platform, etc.)
- **Primary category:**
- **Subcategory:**
- **Official product URL:**
- **Official documentation URL:**

## What it actually does

- **Task-oriented description:**
- **Best-fit user tasks:**
- **Capabilities supported by official documentation:**
- **Inputs accepted:**
- **Outputs produced:**
- **Typical audiences:**

Avoid vendor slogans and broad claims such as "best", "most powerful", or "industry-leading" unless a clearly attributed independent benchmark supports the statement.

## Cost and licensing

- **Pricing profile:** Free / Freemium / Paid / Usage-based / Open source / Mixed
- **Official pricing URL:**
- **Pricing details:** Include currency, billing cadence, quotas, regional conditions, and material upgrade limits where verified.
- **Has a genuine free plan:** Yes / No
- **Open-source licence:** Name the exact licence and link to its source.
- **Self-hosting:** Supported / Not supported / Unclear; link to documentation.

Do not equate an open-source licence with a free hosted service. Do not call a temporary trial a free plan.

## Compatibility and deployment

- **Supported platforms:** Verify each platform from official documentation.
- **Deployment modes:** Hosted / desktop / mobile / API / self-hosted / library / local-first.
- **Expertise level:** Beginner / Intermediate / Advanced / Mixed.
- **Known restrictions:** OS version, hardware, region, account, or plan requirements.

## Search metadata

- **Intent IDs:** Use existing stable IDs where possible.
- **Capabilities:** Describe observable functions, not marketing adjectives.
- **Tags:** Include common user vocabulary and useful synonyms.
- **Alternatives:** Use existing catalogue IDs only.
- **Strengths:** Evidence-backed and specific.
- **Limitations:** Include meaningful trade-offs and plan restrictions.

## Evidence and freshness

- **Source URLs:** Prefer official product, pricing, documentation, licence, security, and release pages.
- **Last verified:** YYYY-MM-DD, or null until reviewed.
- **Evidence note:** State exactly what was checked and what remains uncertain.
- **Independent corroboration:** Add separately attributed evidence for claims that official marketing pages cannot establish.

## Before submitting

- [ ] Stable kebab-case ID; no duplicate ID.
- [ ] All required fields in `lib/catalogue-types.ts` are present.
- [ ] URLs are valid HTTPS links.
- [ ] Pricing profile and `hasFreePlan` are consistent.
- [ ] Open-source status is supported by an identifiable licence.
- [ ] Platforms and deployment modes are documented.
- [ ] Intent IDs correspond to real user tasks and existing matcher rules.
- [ ] Alternative IDs resolve to existing entries.
- [ ] Strengths and limitations are balanced.
- [ ] Unverified claims are clearly labelled rather than guessed.
- [ ] Catalogue validation and search regression checks pass.

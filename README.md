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
Explain what you are trying to accomplish. The current recommendation engine uses a local, deterministic matching system to compare your request with structured catalogue records.

## Recommendation principles
- Task fit matters more than popularity.
- Pricing and open-source licensing are represented separately.
- Recommendations expose strengths, limitations and official links.
- Match scores are relevance estimates, not quality ratings.
- Unknown or unverified details should be labelled rather than guessed.
- The core discovery experience does not require a paid AI inference API.

## Current project status
The project is an early-stage prototype. The catalogue is curated and finite; it is not a live index of every available product. Pricing, plan limits, features and regional availability can change, so check the linked official sources before making a purchase or deployment decision.

See [the catalogue guide](data/CATALOGUE_GUIDE.md) for the data model, pricing semantics and evidence policy.

## Run locally
Requirements: Node.js and npm.
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Useful commands
```bash
npm run dev              # Start the development server
npm run search:test      # Check search matching and phrase boundaries
npm run catalogue:check  # Validate catalogue records and references
npm run lint             # Run ESLint
npm run build            # Create a production build
npm run start            # Serve the production build
```

Run the search and catalogue checks after changing recommendation matching or catalogue data. Run lint and build before merging changes.

## Project structure
```
app/                  Next.js App Router pages and global styles
data/catalogue.ts     Curated product catalogue
data/CATALOGUE_GUIDE.md
lib/catalogue-types.ts
lib/recommendations.ts
lib/search-utils.ts
scripts/                Search tests and catalogue validation
```

## Technology
- Next.js
- React
- TypeScript
- Tailwind CSS

## Current limitations
- The recommendation engine is rule-based, not an LLM-powered reasoning system.
- Catalogue coverage and evidence depth vary by entry.
- Prices and plan limits are not synchronised live.
- User reviews, popularity signals and community submissions are not part of ranking.
- Recommendation quality still needs systematic evaluation against real user prompts.

## Contributing
Before adding or editing an entry, read the catalogue guide. Prefer official product, pricing, documentation and licence pages. Keep IDs stable, avoid unsupported claims, and document uncertainty.

---

Built to make digital discovery simpler.
# ToolCompass MVP release readiness checklist

This checklist is intended to prevent a successful build from being mistaken for a production-ready product.

## Core discovery experience

- [ ] A visitor can browse catalogue categories without entering a prompt.
- [ ] Standard search is the default and does not start a model download.
- [ ] Empty prompts and repeated submissions are handled safely.
- [ ] Search results show why each candidate matched.
- [ ] No-match and weak-match states explain the catalogue limitation honestly.
- [ ] Filters enforce strict budget, platform, and licensing requirements.
- [ ] Users can open official product and pricing sources.
- [ ] The UI distinguishes relevance estimates from quality ratings.
- [ ] Visitors can compare at least two recommendations side by side and see their trade-offs.

## Catalogue quality

- [ ] Every entry has a stable ID and required fields.
- [ ] Product type, capabilities, platforms, and deployment modes are evidence-backed.
- [ ] Pricing profile and free-plan availability are not conflated with licensing.
- [ ] Pricing caveats and regional differences are visible.
- [ ] Alternatives resolve to existing catalogue IDs.
- [ ] Stale or unverified records are identified for review.
- [ ] The catalogue's finite coverage is disclosed.

## Search quality

- [ ] Representative prompts cover each supported intent.
- [ ] Paraphrases are tested, not only exact keyword phrases.
- [ ] Hard constraints are tested independently and in combination.
- [ ] False positives and empty-result cases are reviewed.
- [ ] Recommendation explanations are traceable to catalogue fields.
- [ ] Changes to synonyms and scoring include regression evidence.

## Optional browser AI

- [ ] Browser AI is off by default.
- [ ] Download size and device-resource warnings are accurate.
- [ ] Users can cancel or recover from a failed model load.
- [ ] Model download and inference failures fall back to standard search.
- [ ] Supported browsers and minimum practical device requirements are documented.
- [ ] Real-device tests include lower-powered hardware without risking a user's primary machine.
- [ ] Evaluation measures extraction quality separately from recommendation quality.

## Engineering and operations

- [ ] `npm run lint` passes.
- [ ] `npm run build` passes.
- [ ] Catalogue and AI schema validation commands pass.
- [ ] Search regression checks pass.
- [ ] Production deployment has been tested independently of the development server.
- [ ] No secrets or private credentials are present in the repository.
- [ ] Accessibility, keyboard use, and responsive layouts are reviewed.
- [ ] Error states do not expose sensitive internal details.

## Launch decision

Do not mark the MVP production-ready solely because the checklist's build and lint items pass. Record unresolved risks, assign owners, and make an explicit launch decision based on the user-facing experience and evidence quality.

# ToolCompass privacy and data-flow notes

**Status:** Product documentation draft. This describes the current prototype architecture and must be rechecked whenever analytics, accounts, server APIs, or external integrations are introduced.

## Standard catalogue search

- The default search path runs the deterministic recommendation matcher in the browser using the catalogue bundled with the application.
- The matcher does not require an AI inference API or download model weights.
- Search prompts are used to calculate matches and explanations for the current interaction.
- This architecture does not, by itself, provide a guarantee that the hosting provider, browser, extensions, or infrastructure collect no operational data. Do not make blanket privacy claims without reviewing deployment and hosting configuration.

## Optional browser-AI extraction

- Browser AI is an experimental, user-opt-in feature.
- The browser downloads model assets from the configured model distribution source on first use and may cache them locally.
- Requirement extraction is performed in the browser; the prompt is not intentionally sent to a ToolCompass-hosted inference endpoint by this feature.
- Model asset downloads contact the external asset host and can reveal ordinary network metadata such as an IP address and request information to that provider.
- Browser storage, cache behaviour, WebGPU/WASM support, and device resource usage vary by browser and device.
- The feature should remain optional until compatibility, resource use, and extraction quality are adequately evaluated.

## Product commitments to preserve

1. Do not send user prompts to an external AI provider without clear disclosure and an intentional product change.
2. Do not add analytics or prompt logging silently.
3. Collect only data needed for an explicitly described feature.
4. Explain third-party requests, model downloads, and account requirements before users opt in.
5. Never include API keys or private credentials in browser-delivered code.
6. Provide a way to use the core catalogue without browser AI.
7. Revisit this document when the data flow changes.

## Before public launch

- Inspect hosting, CDN, error logging, and analytics configuration.
- Document cookies, local storage, and service-worker caching if introduced.
- Identify every third-party request made by the application.
- Publish a user-facing privacy notice reviewed for the actual deployment and applicable law.
- Avoid presenting this engineering note as legal advice or as a substitute for a formal privacy policy.

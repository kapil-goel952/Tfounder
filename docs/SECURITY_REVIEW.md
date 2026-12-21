# Security hardening review

**Review date:** 21 December 2026  
**Scope:** Repository configuration and the current prototype code. This is not a penetration test or a certification.

## Changes in this release

- Upgrade Next.js and eslint-config-next from 16.5.1 to 16.5.3, including the lockfile. Next.js 16.5.1 is listed as affected by the December 15, 2026 security advisories; 16.5.2 contains the security fixes, and 16.5.3 is the later 16.5 patch release.
- Add security response headers on all routes: Content-Security-Policy, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, and X-XSS-Protection: 0.
- Disable the X-Powered-By response header.
- Restrict scripts, connections, workers, frames, objects, forms, images, and fonts through a Content Security Policy. The policy allows the pinned jsDelivr Transformers.js runtime and Hugging Face model asset hosts required by the optional browser-AI feature.
- Add automated tests for the security-header configuration.
- Add a high-severity dependency audit and a security-header regression test to CI, plus weekly Dependabot update configuration.
- Pin GitHub Actions dependencies to immutable commit SHAs and retain read-only repository permissions in the quality workflow.
- Add a responsible vulnerability disclosure policy.

## Important CSP trade-off

The current static Next.js application requires inline hydration scripts and styles, so the policy includes `'unsafe-inline'` for scripts and styles. It does **not** allow unrestricted `'unsafe-eval'`. This is a practical baseline, not a nonce-based strict CSP. A nonce-based CSP would require a different request/rendering strategy and should be evaluated separately rather than added without testing the effect on static rendering.

The opt-in AI worker loads a pinned Transformers.js runtime from jsDelivr and model files from Hugging Face. Those third-party origins are explicitly allowed. The browser-AI path must still be tested in supported browsers after deployment because providers can change asset routes or runtime behaviour.

## Architecture observations

- Standard catalogue search and ranking currently run in the browser against the bundled catalogue.
- There are no application API routes, user accounts, database, payment flows, or server-side AI credentials in the inspected prototype.
- User prompts for the optional browser-AI feature are sent to the browser worker, not to a ToolCompass inference server. The worker downloads model assets from external providers.
- Product URLs and pricing URLs are catalogue-controlled strings. The UI opens them in a new tab with `rel="noreferrer"`.
- The application currently has no user-generated HTML rendering or file-upload endpoint.

## Repository settings still requiring maintainer action

Repository files cannot enable every GitHub security control. Review the repository's **Settings → Code security and analysis** and enable, where available:

- Dependabot alerts and Dependabot security updates;
- secret scanning and push protection;
- private vulnerability reporting.

Review repository Actions settings to restrict allowed actions to trusted publishers and require SHA pinning where supported.

## Release checks still required

- Run the repository quality workflow and review the dependency audit result, including any transitive or development-tool findings.
- Test the deployed response headers, not just the Next.js configuration.
- Test the standard-search path and optional AI worker under the enforced CSP in the target browsers.
- Review deployment provider, CDN, DNS, TLS, logs, and environment settings.
- Review third-party JavaScript updates before approving them.
- Conduct a separate penetration test before claiming production-grade security.

Do not advertise this review as proof that the application is secure or production-ready.

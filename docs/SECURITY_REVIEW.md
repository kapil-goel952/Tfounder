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

## Vendor advisories and release references

- [Next.js December 2026 security release (15 December 2026)](https://nextjs.org/blog/december-2026-security-release)
- [GHSA-4f2j-f7g9-g3gf: platform credential disclosure via Server Action redirect chains](https://github.com/vercel/next.js/security/advisories/GHSA-4f2j-f7g9-g3gf)
- [GHSA-rq6j-fh97-5944: unsafe distDir exposes private build artifacts](https://github.com/vercel/next.js/security/advisories/GHSA-rq6j-fh97-5944)
- [GHSA-88fg-wmqf-r2vf: automatic HEAD handling denial of service](https://github.com/vercel/next.js/security/advisories/GHSA-88fg-wmqf-r2vf)
- [GHSA-8887-pcm3-cj28: TIFF image optimisation denial of service](https://github.com/vercel/next.js/security/advisories/GHSA-8887-pcm3-cj28)
- [GHSA-7v27-pfr2-q832: extreme-aspect-ratio PNG image optimisation denial of service](https://github.com/vercel/next.js/security/advisories/GHSA-7v27-pfr2-q832)
- [GHSA-v7pf-f7p7-pj9g: cross-origin link prefetch XSS](https://github.com/vercel/next.js/security/advisories/GHSA-v7pf-f7p7-pj9g)

The December release identifies 16.5.2 as the patched version for the affected 16.5.1 line; the project uses the later 16.5.3 patch release. Recheck the official release page before future upgrades because this record is a dated snapshot.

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

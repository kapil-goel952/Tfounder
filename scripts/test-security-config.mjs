import assert from "node:assert/strict";
import nextConfig from "../next.config.ts";

assert.equal(nextConfig.poweredByHeader, false, "The X-Powered-By header should be disabled.");

const configuredHeaders = await nextConfig.headers?.();
assert.ok(Array.isArray(configuredHeaders), "Next.js security headers must be configured.");
const allHeaders = configuredHeaders.flatMap((rule) => rule.headers ?? []);
const values = new Map(allHeaders.map(({ key, value }) => [key.toLowerCase(), value]));

for (const name of [
  "content-security-policy",
  "strict-transport-security",
  "x-content-type-options",
  "x-frame-options",
  "referrer-policy",
  "permissions-policy",
  "x-xss-protection",
]) {
  assert.ok(values.has(name), `Missing security response header: ${name}`);
}

assert.equal(values.get("x-content-type-options"), "nosniff");
assert.equal(values.get("x-frame-options"), "DENY");
assert.equal(values.get("referrer-policy"), "strict-origin-when-cross-origin");
assert.equal(values.get("x-xss-protection"), "0");
assert.equal(values.get("strict-transport-security"), "max-age=31536000");

const policy = values.get("content-security-policy");
const directives = new Map(
  policy.split(";").map((part) => {
    const [name, ...sources] = part.trim().split(/\\s+/);
    return [name, sources];
  }),
);

for (const directive of ["default-src", "base-uri", "object-src", "frame-src", "frame-ancestors", "form-action", "script-src", "style-src", "img-src", "font-src", "connect-src", "worker-src"]) {
  assert.ok(directives.has(directive), `CSP is missing ${directive}.`);
}

assert.deepEqual(directives.get("object-src"), ["'none'"]);
assert.deepEqual(directives.get("frame-src"), ["'none'"]);
assert.deepEqual(directives.get("frame-ancestors"), ["'none'"]);
assert.ok(directives.get("script-src").includes("'self'"));
assert.ok(directives.get("script-src").includes("https://cdn.jsdelivr.net"));
assert.ok(directives.get("script-src").includes("'wasm-unsafe-eval'"));
assert.ok(!directives.get("script-src").includes("'unsafe-eval'"), "Do not enable unrestricted JavaScript eval.");
assert.ok(directives.get("connect-src").includes("https://huggingface.co"));
assert.ok(directives.get("connect-src").includes("https://*.hf.co"));
assert.ok(directives.get("worker-src").includes("'self'"));

const permissions = values.get("permissions-policy");
for (const feature of ["camera=()", "microphone=()", "geolocation=()", "payment=()", "usb=()"]) {
  assert.ok(permissions.includes(feature), `Permissions-Policy must disable ${feature}.`);
}

console.log("Security header configuration tests passed.");

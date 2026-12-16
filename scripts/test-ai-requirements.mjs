import assert from "node:assert/strict";
import {
  REQUIREMENTS_SCHEMA_VERSION,
  validateUserRequirements,
} from "../lib/ai-requirements.ts";

const validRequirements = {
  schemaVersion: REQUIREMENTS_SCHEMA_VERSION,
  status: "ready",
  goal: "Create a simple portfolio website without paying for hosting.",
  taskTypes: ["build-a-website", "deploy-web-apps"],
  constraints: {
    budget: { value: "free_or_freemium", strict: true, evidence: "without paying" },
    platforms: { include: ["web"], exclude: [], strict: false, evidence: null },
    openSource: { value: "no_preference", strict: false, evidence: null },
    deployment: { include: ["hosted"], exclude: [], strict: false, evidence: null },
  },
  preferences: {
    coding: "low_code",
    expertise: "beginner",
    requiredCapabilities: ["website-builder"],
    preferredCapabilities: ["custom-domain"],
    excludedCapabilities: [],
    priorities: ["ease-of-use"],
  },
  clarification: { needed: false, questions: [] },
  assumptions: [],
};

assert.deepEqual(validateUserRequirements(validRequirements), []);
assert.ok(validateUserRequirements(null).length > 0);
assert.ok(validateUserRequirements({ ...validRequirements, schemaVersion: "2.0" }).includes('schemaVersion must be "1.0".'));
assert.ok(validateUserRequirements({
  ...validRequirements,
  constraints: {
    ...validRequirements.constraints,
    platforms: { include: ["quantum-device"], exclude: [], strict: true, evidence: "only this" },
  },
}).some((error) => error.includes("constraints.platforms")));
assert.ok(validateUserRequirements({
  ...validRequirements,
  status: "needs_clarification",
}).some((error) => error.includes("clarification.needed")));

console.log("AI requirement schema tests passed.");

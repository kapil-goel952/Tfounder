import assert from "node:assert/strict";
import {
  REQUIREMENTS_SCHEMA_VERSION,
  validateRequirementExtraction,
} from "../lib/ai/requirements.ts";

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
    priorities: ["ease_of_use"],
  },
  clarification: { needed: false, questions: [] },
  assumptions: [],
};

assert.equal(validateRequirementExtraction(validRequirements).valid, true);
assert.equal(validateRequirementExtraction(null).valid, false);
assert.equal(validateRequirementExtraction({
  ...validRequirements,
  schemaVersion: "2.0",
}).valid, false);
assert.equal(validateRequirementExtraction({
  ...validRequirements,
  constraints: {
    ...validRequirements.constraints,
    platforms: {
      include: ["windows"],
      exclude: ["windows"],
      strict: true,
      evidence: "Windows only",
    },
  },
}).valid, false);
assert.equal(validateRequirementExtraction({
  ...validRequirements,
  preferences: { ...validRequirements.preferences, priorities: ["popularity"] },
}).valid, false);
assert.equal(validateRequirementExtraction({
  ...validRequirements,
  status: "needs_clarification",
}).valid, false);
assert.equal(validateRequirementExtraction({
  ...validRequirements,
  unexpectedModelField: "invented tool recommendation",
}).valid, false);

console.log("AI requirement schema tests passed.");

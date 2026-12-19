import assert from "node:assert/strict";
import { createRecommendationInput } from "../lib/ai/requirement-adapter.ts";

const baseExtraction = {
  schemaVersion: "1.0",
  status: "ready",
  goal: "Manage passwords across Windows and Android devices.",
  taskTypes: ["manage-passwords"],
  constraints: {
    budget: { value: "free_only", strict: true, evidence: "free only" },
    platforms: {
      include: ["windows", "android"],
      exclude: [],
      strict: true,
      evidence: "Windows and Android",
    },
    openSource: { value: "required", strict: true, evidence: "open source" },
    deployment: {
      include: ["desktop_app", "mobile_app"],
      exclude: ["cloud_api"],
      strict: true,
      evidence: "desktop and mobile apps",
    },
  },
  preferences: {
    coding: "unknown",
    expertise: "beginner",
    requiredCapabilities: ["password-management"],
    preferredCapabilities: ["secure-sync"],
    excludedCapabilities: ["advertising"],
    priorities: ["privacy", "cost"],
  },
  clarification: { needed: false, questions: [] },
  assumptions: [],
};

const input = createRecommendationInput(
  "I need a free open-source password manager for Windows and Android.",
  baseExtraction,
  { budget: "Any budget", platform: "Any platform", preference: "No preference" },
);

assert.equal(input.budget, "Free only");
assert.deepEqual(input.requiredPlatforms, ["Windows", "Android"]);
assert.deepEqual(input.excludedPlatforms, []);
assert.deepEqual(input.requiredDeployments, ["desktop-app", "mobile-app"]);
assert.deepEqual(input.excludedDeployments, ["cloud-api"]);
assert.deepEqual(input.requiredCapabilities, ["password-management"]);
assert.deepEqual(input.preferredCapabilities, ["secure-sync"]);
assert.deepEqual(input.excludedCapabilities, ["advertising"]);
assert.equal(input.requireOpenSource, true);
assert.equal(input.preference, "Open source");
assert.equal(input.aiExtracted, true);
assert.deepEqual(input.taskTypes, ["manage-passwords"]);
assert.match(input.task, /manage passwords/i);

// Explicit UI selections take precedence over model-inferred budget and preference.
const manualOverride = createRecommendationInput(
  "Find a password manager.",
  baseExtraction,
  { budget: "Paid is okay", platform: "Linux", preference: "Privacy focused" },
);
assert.equal(manualOverride.budget, "Paid is okay");
assert.equal(manualOverride.platform, "Linux");
assert.equal(manualOverride.preference, "Privacy focused");
assert.equal(manualOverride.requireOpenSource, true);

// Non-strict platform/deployment includes are preferences, not hard filters.
const softExtraction = structuredClone(baseExtraction);
softExtraction.constraints.platforms.strict = false;
softExtraction.constraints.deployment.strict = false;
softExtraction.constraints.openSource.value = "preferred";
softExtraction.constraints.budget.value = "free_or_freemium";
softExtraction.constraints.budget.strict = false;
const softInput = createRecommendationInput(
  "A password manager.",
  softExtraction,
  { budget: "Any budget", platform: "Any platform", preference: "No preference" },
);
assert.deepEqual(softInput.requiredPlatforms, []);
assert.deepEqual(softInput.preferredPlatforms, ["Windows", "Android"]);
assert.deepEqual(softInput.requiredDeployments, []);
assert.deepEqual(softInput.preferredDeployments, ["desktop-app", "mobile-app"]);
assert.equal(softInput.requireOpenSource, false);
assert.equal(softInput.preferOpenSource, true);
assert.equal(softInput.preferredBudget, "free_or_freemium");

console.log("AI recommendation adapter tests passed.");

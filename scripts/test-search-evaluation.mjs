import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";
import {
  getCatalogueToolById,
  getMatchedIntentsForTask,
  isAllowedByBudget,
  getRecommendations,
} from "../lib/recommendations.ts";

const datasetUrl = new URL("../data/search-evaluation/cases.json", import.meta.url);
const dataset = JSON.parse(await readFile(datasetUrl, "utf8"));

assert.equal(dataset.datasetVersion, "1.0", "Unsupported search evaluation dataset version.");
assert.ok(Array.isArray(dataset.cases) && dataset.cases.length > 0, "Search evaluation dataset must contain cases.");

const caseIds = new Set();
const categories = new Set();
const report = [];
let expectedCandidateCount = 0;
let matchedCandidateCount = 0;
let noMatchCases = 0;

function assertBudgetConstraint(results, budget, caseId) {
  if (budget !== "Free only" && budget !== "Free or freemium") return;

  for (const result of results) {
    const eligible = budget === "Free only"
      ? result.pricing === "Free"
      : result.pricing === "Free" ||
        ((result.pricing === "Freemium" || result.pricing === "Mixed") && result.hasFreePlan);
    assert.ok(eligible, `${caseId}: ${result.name} violates the "${budget}" budget constraint.`);
  }
}

function assertPlatformConstraints(results, platform, requiredPlatforms, caseId) {
  const required = new Set([
    ...(platform && platform !== "Any platform" ? [platform] : []),
    ...(requiredPlatforms ?? []),
  ]);

  for (const result of results) {
    for (const item of required) {
      assert.ok(
        result.platforms.includes(item),
        `${caseId}: ${result.name} does not support required platform ${item}.`,
      );
    }
  }
}

function assertCapabilityConstraints(results, requiredCapabilities, excludedCapabilities, caseId) {
  for (const result of results) {
    const searchable = [
      ...result.capabilities,
      ...result.intents,
      ...result.tags,
      ...result.bestFor,
      result.description,
    ].join(" ").toLowerCase().replace(/-/g, " ");

    for (const capability of requiredCapabilities ?? []) {
      assert.ok(
        searchable.includes(capability.toLowerCase().replace(/-/g, " ")),
        `${caseId}: ${result.name} does not document required capability "${capability}".`,
      );
    }

    for (const capability of excludedCapabilities ?? []) {
      assert.ok(
        !searchable.includes(capability.toLowerCase().replace(/-/g, " ")),
        `${caseId}: ${result.name} includes excluded capability "${capability}".`,
      );
    }
  }
}

// Guard against confusing a free tier with a fully free product.
const fullyFreeTool = getCatalogueToolById("github-pages");
const freemiumTool = getCatalogueToolById("chatgpt");
assert.ok(fullyFreeTool, "The free-only regression fixture must exist.");
assert.ok(freemiumTool, "The freemium regression fixture must exist.");
assert.equal(isAllowedByBudget(fullyFreeTool, "Free only"), true);
assert.equal(isAllowedByBudget(freemiumTool, "Free only"), false);
assert.equal(isAllowedByBudget(freemiumTool, "Free or freemium"), true);

const maxDurationMs = Number(process.env.SEARCH_EVALUATION_MAX_MS ?? "2000");
assert.ok(Number.isFinite(maxDurationMs) && maxDurationMs > 0, "SEARCH_EVALUATION_MAX_MS must be a positive number.");

const evaluationStarted = performance.now();

for (const [index, testCase] of dataset.cases.entries()) {
  assert.ok(testCase && typeof testCase === "object", `Case ${index + 1} must be an object.`);
  assert.ok(typeof testCase.id === "string" && testCase.id.trim(), `Case ${index + 1} needs an id.`);
  assert.ok(!caseIds.has(testCase.id), `Duplicate search evaluation case id: ${testCase.id}.`);
  caseIds.add(testCase.id);

  assert.ok(typeof testCase.category === "string" && testCase.category.trim(), `${testCase.id}: category is required.`);
  categories.add(testCase.category);
  assert.ok(typeof testCase.prompt === "string" && testCase.prompt.trim(), `${testCase.id}: prompt is required.`);
  assert.ok(testCase.constraints && typeof testCase.constraints === "object", `${testCase.id}: constraints are required.`);

  const constraints = testCase.constraints;
  const input = {
    task: testCase.prompt,
    budget: constraints.budget ?? "Any budget",
    platform: constraints.platform ?? "Any platform",
    preference: constraints.preference ?? "No preference",
    ...(testCase.requiredPlatforms ? { requiredPlatforms: testCase.requiredPlatforms } : {}),
    ...(testCase.requiredCapabilities ? { requiredCapabilities: testCase.requiredCapabilities } : {}),
    ...(testCase.excludedCapabilities ? { excludedCapabilities: testCase.excludedCapabilities } : {}),
  };

  const actualIntents = getMatchedIntentsForTask(testCase.prompt);
  if (testCase.expectedIntent) {
    assert.ok(
      actualIntents.includes(testCase.expectedIntent),
      `${testCase.id}: expected intent "${testCase.expectedIntent}" was not detected. Detected: ${actualIntents.join(", ") || "none"}.`,
    );
  }

  const started = performance.now();
  const recommendations = getRecommendations(input);
  const durationMs = performance.now() - started;
  const resultIds = new Set(recommendations.map((result) => result.id));

  assert.ok(recommendations.length <= 8, `${testCase.id}: recommender returned more than 8 results.`);
  assert.equal(resultIds.size, recommendations.length, `${testCase.id}: recommender returned duplicate products.`);

  for (let resultIndex = 0; resultIndex < recommendations.length; resultIndex += 1) {
    const result = recommendations[resultIndex];
    assert.ok(Number.isFinite(result.score) && result.score >= 12 && result.score <= 99,
      `${testCase.id}: ${result.name} has an invalid relevance score.`);
    assert.ok(Array.isArray(result.reasons) && result.reasons.length > 0,
      `${testCase.id}: ${result.name} has no explanation for its recommendation.`);
    if (resultIndex > 0) {
      assert.ok(
        recommendations[resultIndex - 1].score >= result.score,
        `${testCase.id}: recommendations are not sorted by descending score.`,
      );
    }
  }

  assertBudgetConstraint(recommendations, input.budget, testCase.id);
  assertPlatformConstraints(recommendations, input.platform, input.requiredPlatforms, testCase.id);
  assertCapabilityConstraints(recommendations, input.requiredCapabilities, input.excludedCapabilities, testCase.id);

  if (input.preference === "Open source") {
    for (const result of recommendations) {
      assert.ok(result.openSource, `${testCase.id}: proprietary result ${result.name} violates the open-source requirement.`);
    }
  }

  if (testCase.expectedNoMatch) {
    assert.equal(
      recommendations.length,
      0,
      `${testCase.id}: expected the engine to abstain, but it returned: ${recommendations.map((item) => item.name).join(", ")}.`,
    );
    noMatchCases += 1;
  } else {
    assert.ok(Array.isArray(testCase.candidateIds) && testCase.candidateIds.length > 0,
      `${testCase.id}: candidateIds must be provided unless expectedNoMatch is true.`);

    for (const candidateId of testCase.candidateIds) {
      const candidate = getCatalogueToolById(candidateId);
      assert.ok(candidate, `${testCase.id}: unknown catalogue candidate id "${candidateId}".`);
      if (testCase.expectedIntent) {
        assert.ok(candidate.intents.includes(testCase.expectedIntent),
          `${testCase.id}: candidate ${candidate.name} does not declare expected intent "${testCase.expectedIntent}".`);
      }
      expectedCandidateCount += 1;
      assert.ok(
        resultIds.has(candidateId),
        `${testCase.id}: expected relevant candidate ${candidate.name} was not returned. Actual: ${[...resultIds].join(", ") || "no results"}.`,
      );
      matchedCandidateCount += 1;
    }
  }

  report.push({
    id: testCase.id,
    results: recommendations.length,
    topResult: recommendations[0]?.name ?? "No strong match",
    durationMs: Number(durationMs.toFixed(2)),
  });
}

const totalDurationMs = performance.now() - evaluationStarted;
assert.ok(
  totalDurationMs <= maxDurationMs,
  `Search evaluation took ${totalDurationMs.toFixed(2)} ms, exceeding the ${maxDurationMs} ms budget. Investigate matcher performance or raise SEARCH_EVALUATION_MAX_MS for a known slower CI environment.`,
);

console.log(`Search evaluation passed: ${dataset.cases.length} cases across ${categories.size} categories.`);
console.log(`Relevant candidates returned: ${matchedCandidateCount}/${expectedCandidateCount}; abstention cases: ${noMatchCases}.`);
console.log(`Total matcher time: ${totalDurationMs.toFixed(2)} ms (limit: ${maxDurationMs} ms).`);
for (const item of report) {
  console.log(`- ${item.id}: ${item.results} result(s), top: ${item.topResult}, ${item.durationMs} ms`);
}

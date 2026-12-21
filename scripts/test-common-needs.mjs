import assert from "node:assert/strict";
import { commonNeeds } from "../data/common-needs.ts";
import {
  getCatalogueToolById,
  getRecommendations,
} from "../lib/recommendations.ts";

assert.ok(commonNeeds.length >= 6, "Provide several common-need shortcuts.");

const ids = new Set();
for (const need of commonNeeds) {
  assert.ok(need.id && need.id.trim(), "Every common need requires a stable id.");
  assert.ok(!ids.has(need.id), `Duplicate common-need id: ${need.id}`);
  ids.add(need.id);

  assert.ok(need.label && need.label.trim(), `${need.id}: label is required.`);
  assert.ok(need.description && need.description.trim(), `${need.id}: description is required.`);
  assert.ok(need.prompt && need.prompt.trim(), `${need.id}: prompt is required.`);
  assert.ok(Array.isArray(need.expectedToolIds) && need.expectedToolIds.length > 0,
    `${need.id}: expectedToolIds must contain at least one catalogue id.`);

  const results = getRecommendations({
    task: need.prompt,
    budget: "Any budget",
    platform: "Any platform",
    preference: "No preference",
  });
  const resultIds = new Set(results.map((result) => result.id));

  for (const toolId of need.expectedToolIds) {
    assert.ok(getCatalogueToolById(toolId), `${need.id}: unknown expected catalogue id "${toolId}".`);
    assert.ok(resultIds.has(toolId),
      `${need.id}: expected ${toolId} was not recommended. Actual results: ${[...resultIds].join(", ") || "none"}.`);
  }
}

console.log(`Common-need checks passed: ${commonNeeds.length} shortcuts, ${ids.size} unique IDs.`);

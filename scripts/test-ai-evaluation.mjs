import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  validateRequirementExtraction,
} from "../lib/ai/requirements.ts";

const datasetUrl = new URL("../data/ai-evaluation/cases.json", import.meta.url);
const dataset = JSON.parse(await readFile(datasetUrl, "utf8"));

assert.equal(dataset.datasetVersion, "1.0");
assert.ok(Array.isArray(dataset.cases), "Evaluation dataset must contain a cases array.");
assert.ok(dataset.cases.length >= 20, "Evaluation dataset must contain at least 20 cases.");

const ids = new Set();
const prompts = new Set();
const categories = new Set();
let clarificationCases = 0;

for (const [index, testCase] of dataset.cases.entries()) {
  assert.ok(testCase.id && typeof testCase.id === "string", `Case ${index} must have an id.`);
  assert.ok(!ids.has(testCase.id), `Duplicate evaluation case id: ${testCase.id}`);
  ids.add(testCase.id);

  assert.ok(testCase.category && typeof testCase.category === "string", `Case ${testCase.id} needs a category.`);
  categories.add(testCase.category);

  assert.ok(testCase.prompt && testCase.prompt.trim(), `Case ${testCase.id} needs a prompt.`);
  assert.ok(!prompts.has(testCase.prompt), `Duplicate prompt in case ${testCase.id}.`);
  prompts.add(testCase.prompt);

  const validation = validateRequirementExtraction(testCase.expected);
  assert.equal(
    validation.valid,
    true,
    `Expected output for ${testCase.id} is invalid: ${validation.valid ? "" : validation.errors.join("; ")}`,
  );

  if (testCase.expected.status === "needs_clarification") clarificationCases += 1;
}

for (const category of [
  "basic_intent", "budget", "platform", "licensing", "deployment",
  "capability", "privacy", "clarification", "conflict", "multi-constraint",
]) {
  assert.ok(categories.has(category), `Missing evaluation category: ${category}`);
}

assert.ok(clarificationCases >= 3, "Include multiple examples that genuinely require clarification.");

console.log(
  `AI evaluation dataset check passed: ${dataset.cases.length} cases across ${categories.size} categories (${clarificationCases} clarification cases).`,
);

import assert from "node:assert/strict";
import { containsSearchPhrase, normalizeSearchText } from "../lib/search-utils.ts";

assert.equal(normalizeSearchText("  Build an API!  "), "build an api");
assert.equal(containsSearchPhrase("I need an API testing tool", "api"), true);
assert.equal(containsSearchPhrase("I want to increase capital", "api"), false);
assert.equal(containsSearchPhrase("Create a landing page for my app", "landing page"), true);
assert.equal(containsSearchPhrase("Create a landing-page for my app", "landing page"), true);
assert.equal(containsSearchPhrase("   ", "api"), false);
assert.equal(containsSearchPhrase("I need an API", "   "), false);
assert.equal(containsSearchPhrase("I want to draw digital illustrations and create concept art.", "concept art"), true);
assert.equal(containsSearchPhrase("I use node.js every day.", "node.js"), true);
assert.equal(containsSearchPhrase("I need an API.", "api"), true);

console.log("Search utility tests passed.");

import assert from "node:assert/strict";
import { containsSearchPhrase, normalizeSearchText } from "../lib/search-utils.ts";

assert.equal(normalizeSearchText("  Build an API!  "), "build an api");
assert.equal(containsSearchPhrase("I need an API testing tool", "api"), true);
assert.equal(containsSearchPhrase("I want to increase capital", "api"), false);
assert.equal(containsSearchPhrase("Create a landing page for my app", "landing page"), true);
assert.equal(containsSearchPhrase("Create a landing-page for my app", "landing page"), true);
assert.equal(containsSearchPhrase("   ", "api"), false);
assert.equal(containsSearchPhrase("I need an API", "   "), false);

console.log("Search utility tests passed.");

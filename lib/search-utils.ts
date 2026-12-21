
export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/-/g, " ")
    .replace(/[^a-z0-9.+#\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}


/**
 * Normalize punctuation for phrase boundaries while preserving useful code
 * symbols such as "+" and "#". Dots become separators so a phrase at the end
 * of a sentence (for example, "concept art.") still matches.
 */
function normalizePhraseBoundaryText(value: string): string {
  return normalizeSearchText(value)
    .replace(/[^a-z0-9+#\\s]/g, " ")
    .replace(/\\s+/g, " ")
    .trim();
}

/** Match a phrase as whole words, avoiding accidental substring hits (for example, "api" in "capital"). */
export function containsSearchPhrase(value: string, phrase: string): boolean {
  const normalizedValue = normalizePhraseBoundaryText(value);
  const normalizedPhrase = normalizePhraseBoundaryText(phrase);
  if (!normalizedValue || !normalizedPhrase) return false;
  return (" " + normalizedValue + " ").includes(" " + normalizedPhrase + " ");
}

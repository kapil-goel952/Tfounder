
export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/-/g, " ")
    .replace(/[^a-z0-9.+#\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}


/** Match a phrase as whole words, avoiding accidental substring hits (for example, "api" in "capital"). */
export function containsSearchPhrase(value: string, phrase: string): boolean {
  const normalizedValue = normalizeSearchText(value);
  const normalizedPhrase = normalizeSearchText(phrase);
  if (!normalizedValue || !normalizedPhrase) return false;
  return (" " + normalizedValue + " ").includes(" " + normalizedPhrase + " ");
}

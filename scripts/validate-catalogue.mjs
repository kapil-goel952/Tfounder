import { catalogue } from "../data/catalogue.ts";

const errors = [];
const ids = new Set();
const validPricing = new Set(["Free", "Freemium", "Paid", "Usage-based", "Open source", "Mixed"]);
const requiredFields = [
  "id", "name", "vendor", "productType", "category", "subcategory", "description",
  "url", "pricing", "pricingDetails", "pricingUrl", "hasFreePlan", "openSource",
  "selfHostable", "platforms", "deployment", "expertise", "intents", "capabilities",
  "inputs", "outputs", "audiences", "tags", "bestFor", "strengths", "limitations",
  "alternatives", "sourceUrls", "lastVerified", "evidenceNote",
];

for (const [index, tool] of catalogue.entries()) {
  const label = tool?.id || `entry-${index + 1}`;

  for (const field of requiredFields) {
    if (!(field in tool)) errors.push(`${label}: missing field "${field}"`);
  }

  for (const field of ["name", "vendor", "productType", "category", "subcategory", "description", "pricingDetails", "evidenceNote"]) {
    if (typeof tool[field] !== "string" || !tool[field].trim()) {
      errors.push(`${label}: "${field}" must be a non-empty string`);
    }
  }

  for (const field of ["platforms", "deployment", "intents", "capabilities", "inputs", "outputs", "audiences", "tags", "bestFor", "strengths", "limitations", "alternatives", "sourceUrls"]) {
    if (!Array.isArray(tool[field]) || tool[field].some((value) => typeof value !== "string" || !value.trim())) {
      errors.push(`${label}: "${field}" must be an array of non-empty strings`);
    }
  }

  if (!tool.id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tool.id)) {
    errors.push(`${label}: id must be a non-empty kebab-case string`);
  } else if (ids.has(tool.id)) {
    errors.push(`${label}: duplicate id "${tool.id}"`);
  } else {
    ids.add(tool.id);
  }

  if (!validPricing.has(tool.pricing)) errors.push(`${label}: invalid pricing profile "${tool.pricing}"`);
  if (typeof tool.hasFreePlan !== "boolean") errors.push(`${label}: hasFreePlan must be boolean`);
  if (typeof tool.openSource !== "boolean") errors.push(`${label}: openSource must be boolean`);
  // Licensing and commercial pricing are independent dimensions: an open-source
  // project can still offer a paid hosted/freemium service.

  for (const field of ["url", "pricingUrl", ...((tool.sourceUrls ?? []).map((_, i) => `sourceUrls.${i}`))]) {
    const value = field.startsWith("sourceUrls.") ? tool.sourceUrls[Number(field.split(".")[1])] : tool[field];
    try {
      const parsed = new URL(value);
      if (parsed.protocol !== "https:") errors.push(`${label}: ${field} should use HTTPS`);
    } catch {
      errors.push(`${label}: ${field} is not a valid URL`);
    }
  }

  if (tool.lastVerified !== null) {
    const isDateShape = typeof tool.lastVerified === "string" && /^\d{4}-\d{2}-\d{2}$/.test(tool.lastVerified);
    const parsedDate = isDateShape ? new Date(`${tool.lastVerified}T00:00:00Z`) : null;
    if (!parsedDate || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== tool.lastVerified) {
      errors.push(`${label}: lastVerified must be a real ISO calendar date or null`);
    }
  }
  for (const alternative of tool.alternatives ?? []) {
    if (alternative === tool.id) errors.push(`${label}: cannot list itself as an alternative`);
  }
}

for (const tool of catalogue) {
  for (const alternative of tool.alternatives ?? []) {
    if (!ids.has(alternative)) errors.push(`${tool.id}: unresolved alternative "${alternative}"`);
  }
}

if (errors.length) {
  console.error(`Catalogue validation failed with ${errors.length} issue(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  const categories = new Set(catalogue.map((tool) => tool.category));
  console.log(`Catalogue validation passed: ${catalogue.length} entries across ${categories.size} categories.`);
}

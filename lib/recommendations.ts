import { catalogue } from "../data/catalogue.ts";
import { containsSearchPhrase } from "./search-utils.ts";
import type {
  Budget,
  CatalogueTool,
  Platform,
  Preference,
  Recommendation,
  SearchRequirements,
} from "@/lib/catalogue-types";

export type {
  Budget,
  CatalogueTool,
  Platform,
  Preference,
  Recommendation,
  SearchRequirements,
} from "@/lib/catalogue-types";

const stopWords = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "need", "want",
  "help", "how", "can", "you", "use", "using", "tool", "tools", "please",
  "some", "any", "best", "good", "make", "get", "find", "give", "me",
]);

const synonyms: Record<string, string[]> = {
  website: ["web", "site", "webpage", "landing page", "portfolio"],
  web: ["website", "site", "webpage"],
  coding: ["code", "programming", "developer", "software development"],
  code: ["coding", "programming", "source code", "developer"],
  image: ["photo", "picture", "graphic", "visual", "artwork"],
  video: ["movie", "clip", "editing", "footage"],
  presentation: ["slides", "pitch deck", "powerpoint"],
  spreadsheet: ["excel", "sheets", "csv", "tabular data", "workbook", "formulas"],
  document: ["pdf", "word", "docx", "report", "notes"],
  pdf: ["document", "merge", "split", "compress", "convert"],
  research: ["search", "sources", "citations", "papers", "evidence"],
  automate: ["automation", "workflow", "integration", "trigger"],
  workflow: ["automation", "process", "integration"],
  password: ["credentials", "login", "vault", "security"],
  meeting: ["video call", "conference", "webinar", "transcript"],
  notes: ["knowledge base", "wiki", "markdown", "notebook"],
  store: ["ecommerce", "shop", "online store", "products"],
  audio: ["sound", "speech", "voice", "transcription"],
  transcription: ["speech to text", "audio", "captions", "subtitles"],
  translation: ["translate", "localization", "languages"],
  agent: ["automation", "assistant", "workflow", "autonomous"],
  llm: ["large language model", "language model", "generative ai", "model api"],
  container: ["docker", "kubernetes", "image", "deployment"],
  api: ["endpoint", "rest", "http", "integration", "sdk"],
  background: ["remove background", "transparent background", "cutout", "background remover"],
  app: ["application", "software", "mobile app", "web app"],
  database: ["sql", "postgres", "data storage", "records", "database management"],
  security: ["privacy", "secure", "authentication", "encryption", "protection"],
  deploy: ["deployment", "hosting", "publish", "release", "go live"],

};

const intentRules: Array<{ intent: string; phrases: string[] }> = [
  { intent: "build-a-website", phrases: ["build a website", "create a website", "make a website", "website builder", "landing page", "portfolio site", "portfolio website", "personal website"] },
  { intent: "deploy-web-apps", phrases: ["deploy my app", "deploy a website", "host my app", "publish my website", "deploy next.js", "deploy react"] },
  { intent: "assist-with-code", phrases: ["help me code", "write code", "coding assistant", "debug code", "explain code", "programming help", "write and debug code", "help me write code"] },
  { intent: "research-a-topic", phrases: ["research a topic", "find information", "research online", "find sources", "compare tools", "current information"] },
  { intent: "work-with-pdf-files", phrases: ["pdf", "pdf files", "edit pdf", "merge pdf", "compress pdf", "convert pdf"] },
  { intent: "edit-images", phrases: ["edit an image", "edit a photo", "image editing", "retouch photos", "remove image background", "remove background"] },
  { intent: "remove-image-backgrounds", phrases: ["remove the background", "background remover", "make background transparent", "cut out an object"] },
  { intent: "edit-photos", phrases: ["edit photos", "photo editor", "retouch a photo", "enhance a photo"] },
  { intent: "create-concept-art", phrases: ["create concept art", "concept art", "digital painting", "draw digital art", "make an illustration", "draw digital illustrations"] },
  { intent: "generate-images-via-api", phrases: ["image generation api", "generate images through an api", "text to image api"] },
  { intent: "generate-text-via-api", phrases: ["text generation api", "llm api", "generate text through an api", "chat completions api"] },
  { intent: "process-audio-via-api", phrases: ["speech to text api", "transcribe audio", "audio transcription", "text to speech api"] },
  { intent: "build-ai-agents", phrases: ["build an ai agent", "create ai agents", "agent framework", "autonomous ai agent"] },
  { intent: "integrate-an-llm", phrases: ["integrate an llm", "connect to a language model", "add an llm to my app"] },
  { intent: "fine-tune-models", phrases: ["fine tune a model", "fine-tune an llm", "customize a pretrained model"] },
  { intent: "work-with-spreadsheets", phrases: ["work with spreadsheets", "edit an excel file", "spreadsheet formulas", "analyze csv files"] },
  { intent: "containerize-applications", phrases: ["containerize an app", "create docker containers", "package app in docker"] },
  { intent: "deploy-ml-models", phrases: ["deploy a machine learning model", "host an ml model", "serve model predictions"] },
  { intent: "build-ai-workflows", phrases: ["build an ai workflow", "connect ai models in a workflow", "visual ai workflow builder"] },
  { intent: "research-from-sources", phrases: ["research from documents", "ask questions about pdf", "study from notes", "summarize my sources", "study from pdf", "study from my pdfs", "ask questions using documents", "ask questions about documents"] },
  { intent: "write-and-edit-text", phrases: ["write an essay", "write an email", "improve my writing", "write content", "draft text", "rewrite this"] },
  { intent: "summarize-content", phrases: ["summarize", "summary", "make a summary", "shorten this"] },
  { intent: "analyze-files", phrases: ["analyze files", "analyze a document", "analyze spreadsheet", "read this file"] },
  { intent: "create-images", phrases: ["generate image", "create image", "text to image", "make a picture", "product image"] },
  { intent: "design-social-graphics", phrases: ["social media post", "instagram post", "poster", "thumbnail", "flyer"] },
  { intent: "design-user-interfaces", phrases: ["ui design", "ux design", "design an app", "wireframe", "prototype interface"] },
  { intent: "create-presentations", phrases: ["make a presentation", "create slides", "pitch deck", "presentation design"] },
  { intent: "manage-notes", phrases: ["take notes", "organize notes", "personal knowledge base", "markdown notes"] },
  { intent: "manage-project-tasks", phrases: ["manage tasks", "project board", "kanban", "track project"] },
  { intent: "automate-workflows", phrases: ["automate workflow", "automate tasks", "connect apps", "no code automation"] },
  { intent: "host-video-meetings", phrases: ["video meeting", "online meeting", "video conference", "online class"] },
  { intent: "message-a-team", phrases: ["team chat", "team messaging", "chat with team", "work communication", "place to chat", "chat and share work updates"] },
  { intent: "test-rest-apis", phrases: ["test api", "test rest api", "send http request", "api testing", "inspect an api response"] },
  { intent: "debug-http-requests", phrases: ["debug http request", "inspect http headers", "troubleshoot an api request", "debug an endpoint"] },
  { intent: "query-sql-databases", phrases: ["write sql queries", "query a sql database", "run sql", "explore database records"] },
  { intent: "build-an-app-backend", phrases: ["backend for app", "build a backend", "app backend", "authentication database", "backend with authentication", "authentication and a database for my app"] },
  { intent: "store-relational-data", phrases: ["relational database", "sql database", "store structured data", "postgres database"] },
  { intent: "train-machine-learning-models", phrases: ["train ai model", "train machine learning", "build neural network", "deep learning"] },
  { intent: "analyze-business-data", phrases: ["business dashboard", "data analytics", "business intelligence", "visualize data", "bi report"] },
  { intent: "manage-passwords", phrases: ["manage passwords", "password manager", "store passwords", "secure passwords"] },
  { intent: "create-invoices", phrases: ["create invoice", "make invoices", "accounting software", "gst invoice"] },
  { intent: "manage-customer-relationships", phrases: ["manage customers", "track leads", "sales crm", "customer relationship"] },
  { intent: "build-an-online-store", phrases: ["online store", "sell products online", "ecommerce website", "e commerce"] },
];

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9.+#\s-]/g, " ").replace(/\s+/g, " ").trim();
}

function words(value: string): string[] {
  return normalize(value)
    .split(" ")
    .filter((word) => word.length > 2 && !stopWords.has(word));
}

function expandTerms(task: string): Set<string> {
  const terms = new Set(words(task));
  for (const term of [...terms]) {
    for (const synonym of synonyms[term] ?? []) {
      for (const expanded of words(synonym)) terms.add(expanded);
    }
  }
  return terms;
}

export function getMatchedIntentsForTask(task: string): string[] {
  const normalizedTask = normalize(task);
  return intentRules
    .filter((rule) => rule.phrases.some((phrase) => containsSearchPhrase(normalizedTask, phrase)))
    .map((rule) => rule.intent);
}

function isAllowedByBudget(tool: CatalogueTool, budget: Budget): boolean {
  if (budget === "Free only") {
    return (
      tool.pricing === "Free" ||
      ((tool.pricing === "Freemium" || tool.pricing === "Mixed") && tool.hasFreePlan)
    );
  }

  if (budget === "Free or freemium") {
    return (
      tool.pricing === "Free" ||
      ((tool.pricing === "Freemium" || tool.pricing === "Mixed") && tool.hasFreePlan)
    );
  }

  return true;
}

function supportsPreference(tool: CatalogueTool, preference: Preference): boolean {
  if (preference === "Open source") return tool.openSource;
  if (preference === "Easy to use") return tool.expertise === "Beginner";
  if (preference === "Privacy focused") return tool.selfHostable || tool.deployment.includes("local-first");
  if (preference === "Developer friendly") {
    return [
      "AI coding assistant",
      "AI code editor",
      "Model API platform",
      "AI model",
      "Machine-learning framework",
      "Source-code editor",
      "Code hosting and collaboration platform",
      "API development and testing platform",
      "Container development platform",
      "Backend-as-a-service platform",
      "Serverless developer platform",
    ].includes(tool.productType);
  }
  return false;
}

function preferenceBonus(tool: CatalogueTool, preference: Preference): number {
  if (preference === "No preference") return 0;
  return supportsPreference(tool, preference) ? 10 : 0;
}

function humanize(value: string): string {
  return value.replace(/-/g, " ");
}

export function getRecommendations(input: SearchRequirements): Recommendation[] {
  const terms = expandTerms(input.task);
  const requestedIntents = [...new Set([
    ...getMatchedIntentsForTask(input.task),
    ...(input.taskTypes ?? []),
  ])];
  const normalizedTask = normalize(input.task);
  const inferredBudget: Budget =
    input.budget !== "Any budget"
      ? input.budget
      : !input.aiExtracted && /without spending money|completely free|free only|no budget|zero budget/.test(normalizedTask)
        ? "Free only"
        : !input.aiExtracted && /free tool|free software|no-cost|no cost/.test(normalizedTask)
          ? "Free or freemium"
          : "Any budget";
  const inferredPreference: Preference =
    input.preference !== "No preference"
      ? input.preference
      : !input.aiExtracted && /open source|open-source/.test(normalizedTask)
        ? "Open source"
        : !input.aiExtracted && /privacy|offline|local only/.test(normalizedTask)
          ? "Privacy focused"
          : !input.aiExtracted && /beginner|easy to use|simple to use/.test(normalizedTask)
            ? "Easy to use"
            : "No preference";
  const explicitlyRequiresOpenSource =
    input.preference === "Open source" || (!input.aiExtracted && /open source|open-source/.test(normalizedTask));
  const inferredPlatform: Platform =
    input.platform !== "Any platform"
      ? input.platform
      : input.aiExtracted
        ? "Any platform"
        : /\bwindows\b/.test(normalizedTask)
          ? "Windows"
          : /\blinux\b/.test(normalizedTask)
            ? "Linux"
            : /\bmac ?os\b/.test(normalizedTask)
              ? "macOS"
              : /\bandroid\b/.test(normalizedTask)
                ? "Android"
                : /\bios\b/.test(normalizedTask)
                  ? "iOS"
                  : /self[ -]?hosted|on[- ]premises/.test(normalizedTask)
                    ? "Self-hosted"
                    : /\bapi\b/.test(normalizedTask)
                      ? "API"
                      : "Any platform";

  const requiredPlatforms = [...new Set([
    ...(input.requiredPlatforms ?? []),
    ...(inferredPlatform !== "Any platform" ? [inferredPlatform] : []),
  ])];
  const preferredPlatforms = input.platform === "Any platform"
    ? (input.preferredPlatforms ?? []).filter((item) => !requiredPlatforms.includes(item))
    : [];
  const excludedPlatforms = input.excludedPlatforms ?? [];
  const requiredDeployments = input.requiredDeployments ?? [];
  const preferredDeployments = input.preferredDeployments ?? [];
  const excludedDeployments = input.excludedDeployments ?? [];
  const requiredCapabilities = input.requiredCapabilities ?? [];
  const preferredCapabilities = input.preferredCapabilities ?? [];
  const excludedCapabilities = input.excludedCapabilities ?? [];
  const requireOpenSource = input.requireOpenSource ??
    (!input.aiExtracted && (input.preference === "Open source" || /open source|open-source/.test(normalizedTask)));
  const preferOpenSource = input.preferOpenSource ?? false;
  const results: Recommendation[] = [];

  for (const tool of catalogue) {
    if (!isAllowedByBudget(tool, inferredBudget)) continue;
    if ((explicitlyRequiresOpenSource || requireOpenSource) && !tool.openSource) continue;
    if (requiredPlatforms.some((required) => !tool.platforms.includes(required))) continue;
    if (excludedPlatforms.some((excluded) => tool.platforms.includes(excluded))) continue;
    if (requiredDeployments.some((required) => !tool.deployment.includes(required))) continue;
    if (excludedDeployments.some((excluded) => tool.deployment.includes(excluded))) continue;

    const searchableText = normalize([
      tool.category,
      tool.subcategory,
      tool.description,
      ...tool.tags,
      ...tool.bestFor,
      ...tool.capabilities,
      ...tool.intents,
    ].join(" "));
    const searchableWords = new Set(words(searchableText));
    const matchedTerms = [...terms].filter((term) => searchableWords.has(term));
    const matchedIntents = requestedIntents.filter((intent) => tool.intents.includes(intent));
    const exactPhraseMatches = tool.bestFor.filter((phrase) =>
      containsSearchPhrase(input.task, phrase),
    );
    const matchesCapability = (capability: string) =>
      containsSearchPhrase(searchableText, capability.replace(/-/g, " "));
    const matchedRequiredCapabilities = requiredCapabilities.filter(matchesCapability);
    const matchedPreferredCapabilities = preferredCapabilities.filter(matchesCapability);
    const matchedExcludedCapabilities = excludedCapabilities.filter(matchesCapability);

    if (matchedRequiredCapabilities.length !== requiredCapabilities.length) continue;
    if (matchedExcludedCapabilities.length > 0) continue;

    const matchedPreferredPlatforms = preferredPlatforms.filter((item) => tool.platforms.includes(item));
    const matchedPreferredDeployments = preferredDeployments.filter((item) => tool.deployment.includes(item));

    const termScore = Math.min(42, matchedTerms.length * 6);
    const intentScore = Math.min(48, matchedIntents.length * 24);
    const phraseScore = Math.min(20, exactPhraseMatches.length * 10);
    const preference = preferenceBonus(tool, inferredPreference);
    const platformBonus = Math.min(8, matchedPreferredPlatforms.length * 4);
    const deploymentBonus = Math.min(6, matchedPreferredDeployments.length * 3);
    const capabilityBonus = Math.min(12, matchedPreferredCapabilities.length * 6);
    const openSourceBonus = preferOpenSource && tool.openSource ? 8 : 0;
    const budgetPreferenceMatches = input.preferredBudget
      ? isAllowedByBudget(tool, input.preferredBudget === "free_only" ? "Free only" : "Free or freemium")
      : false;
    const budgetPreferenceBonus = budgetPreferenceMatches ? 6 : 0;
    const score = Math.min(99, termScore + intentScore + phraseScore + preference +
      platformBonus + deploymentBonus + capabilityBonus + openSourceBonus + budgetPreferenceBonus);

    if (score < 12) continue;

    const reasons: string[] = [];
    if (matchedIntents.length) {
      reasons.push("Supports this task: " + matchedIntents.map(humanize).join(", "));
    }
    if (matchedTerms.length) {
      reasons.push("Relevant capabilities or terms: " + matchedTerms.slice(0, 4).join(", "));
    }
    if (inferredBudget === "Free only" || inferredBudget === "Free or freemium") {
      reasons.push(tool.pricing === "Free"
        ? "Listed as free for the described basic use"
        : "Offers a no-cost tier; check quotas and upgrade conditions");
    } else if (budgetPreferenceMatches) {
      reasons.push("Matches your preference for free or freemium access");
    }
    for (const required of requiredPlatforms) {
      reasons.push("Supports required platform: " + required);
    }
    for (const preferred of matchedPreferredPlatforms) {
      reasons.push("Also supports preferred platform: " + preferred);
    }
    for (const required of requiredDeployments) {
      reasons.push("Supports required deployment: " + required);
    }
    for (const capability of matchedRequiredCapabilities) {
      reasons.push("Provides required capability: " + capability);
    }
    for (const capability of matchedPreferredCapabilities) {
      reasons.push("Provides preferred capability: " + capability);
    }
    if (requireOpenSource || explicitlyRequiresOpenSource) {
      reasons.push("Matches the required open-source constraint");
    } else if (preferOpenSource && tool.openSource) {
      reasons.push("Matches your open-source preference");
    }
    if (inferredPreference !== "No preference" && supportsPreference(tool, inferredPreference)) {
      reasons.push("Matches your " + inferredPreference.toLowerCase() + " preference");
    }

    results.push({ ...tool, score, reasons });
  }

  return results
    .sort((a, b) => {
      const aIntentFit = requestedIntents.filter((intent) => a.intents.includes(intent)).length;
      const bIntentFit = requestedIntents.filter((intent) => b.intents.includes(intent)).length;
      const aPhraseFit = a.bestFor.filter((phrase) => normalizedTask.includes(normalize(phrase))).length;
      const bPhraseFit = b.bestFor.filter((phrase) => normalizedTask.includes(normalize(phrase))).length;

      return (
        b.score - a.score ||
        bIntentFit - aIntentFit ||
        bPhraseFit - aPhraseFit ||
        a.name.localeCompare(b.name)
      );
    })
    .slice(0, 8);
}

export const catalogueSize = catalogue.length;

export function getCatalogueCategories(): string[] {
  return [...new Set(catalogue.map((tool) => tool.category))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function getToolsByCategory(category: string): CatalogueTool[] {
  return catalogue
    .filter((tool) => tool.category === category)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getAllCatalogueTools(): CatalogueTool[] {
  return [...catalogue].sort((a, b) => a.name.localeCompare(b.name));
}

export function getCatalogueToolById(id: string): CatalogueTool | undefined {
  return catalogue.find((tool) => tool.id === id);
}

export function getCatalogueSummary() {
  return {
    total: catalogue.length,
    categories: getCatalogueCategories().length,
    openSource: catalogue.filter((tool) => tool.openSource).length,
    withFreeAccess: catalogue.filter((tool) => tool.pricing === "Free" || tool.hasFreePlan).length,
    verifiedEntries: catalogue.filter((tool) => tool.lastVerified !== null).length,
    verifiedPricing: catalogue.filter((tool) => tool.pricingDetails && tool.lastVerified !== null).length,
    researchDate: "2026-12-13",
  };
}

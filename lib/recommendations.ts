export type Budget = "Any budget" | "Free only" | "Free or freemium" | "Paid is okay";
export type Platform =
  | "Any platform"
  | "Web"
  | "Windows"
  | "Linux"
  | "macOS"
  | "Android"
  | "iOS";
export type Preference =
  | "No preference"
  | "Open source"
  | "Easy to use"
  | "Privacy focused"
  | "Developer friendly";

export type SearchRequirements = {
  task: string;
  budget: Budget;
  platform: Platform;
  preference: Preference;
};

export type CatalogueTool = {
  id: string;
  name: string;
  category: string;
  description: string;
  url: string;
  platforms: Platform[];
  pricing: "Free" | "Freemium" | "Paid";
  openSource: boolean;
  tags: string[];
  bestFor: string[];
  strengths: string[];
  limitations: string[];
};

export type Recommendation = CatalogueTool & {
  score: number;
  reasons: string[];
};

const catalogue: CatalogueTool[] = [
  {
    id: "github-pages",
    name: "GitHub Pages",
    category: "Website hosting",
    description: "Host static websites directly from a GitHub repository.",
    url: "https://pages.github.com/",
    platforms: ["Web"],
    pricing: "Free",
    openSource: false,
    tags: ["website", "web", "hosting", "static site", "html", "css", "javascript", "portfolio", "documentation"],
    bestFor: ["publish a portfolio", "host a static website", "deploy html css javascript"],
    strengths: ["Free static-site hosting", "Works with Git-based workflows"],
    limitations: ["Not designed for server-side application hosting"],
  },
  {
    id: "vercel",
    name: "Vercel",
    category: "Website deployment",
    description: "Deploy frontend projects and modern web applications.",
    url: "https://vercel.com/",
    platforms: ["Web"],
    pricing: "Freemium",
    openSource: false,
    tags: ["website", "web", "hosting", "deployment", "next.js", "react", "frontend", "developer"],
    bestFor: ["deploy a next.js app", "publish a react website", "host a frontend project"],
    strengths: ["Straightforward Git-based deployments", "Strong integration with Next.js"],
    limitations: ["Usage limits and paid plans depend on the current plan"],
  },
  {
    id: "wordpress",
    name: "WordPress",
    category: "Website builder",
    description: "Create and manage content-rich websites with a large plugin ecosystem.",
    url: "https://wordpress.org/",
    platforms: ["Web"],
    pricing: "Free",
    openSource: true,
    tags: ["website", "web", "blog", "cms", "content", "store", "ecommerce", "no code"],
    bestFor: ["build a blog", "create a content website", "manage website pages"],
    strengths: ["Open-source software", "Extensible themes and plugins"],
    limitations: ["Self-hosting requires setup and maintenance"],
  },
  {
    id: "canva",
    name: "Canva",
    category: "Design and visual content",
    description: "Design presentations, social graphics, simple marketing assets and more.",
    url: "https://www.canva.com/",
    platforms: ["Web", "Windows", "macOS", "Android", "iOS"],
    pricing: "Freemium",
    openSource: false,
    tags: ["design", "graphic", "image", "social media", "presentation", "poster", "thumbnail", "easy"],
    bestFor: ["make a poster", "design social media posts", "create a presentation"],
    strengths: ["Beginner-friendly editor", "Templates for common design tasks"],
    limitations: ["Some assets and features require a paid plan"],
  },
  {
    id: "gimp",
    name: "GIMP",
    category: "Image editing",
    description: "A free, open-source image editor for photo manipulation and graphics.",
    url: "https://www.gimp.org/",
    platforms: ["Windows", "Linux", "macOS"],
    pricing: "Free",
    openSource: true,
    tags: ["image", "photo", "editing", "graphic", "retouch", "design", "offline", "privacy"],
    bestFor: ["edit photos", "remove image backgrounds manually", "create raster graphics"],
    strengths: ["Free and open source", "Can be used offline"],
    limitations: ["Learning curve can be higher than simpler editors"],
  },
  {
    id: "firefly",
    name: "Adobe Firefly",
    category: "AI image generation",
    description: "Generate and edit visual assets using Adobe's generative AI features.",
    url: "https://firefly.adobe.com/",
    platforms: ["Web"],
    pricing: "Freemium",
    openSource: false,
    tags: ["ai", "image", "image generation", "text to image", "generative", "creative", "product image"],
    bestFor: ["generate an image from text", "create product visuals", "edit images with ai"],
    strengths: ["AI-assisted image creation and editing", "Part of Adobe's creative ecosystem"],
    limitations: ["Usage allowances and features depend on the current plan"],
  },
  {
    id: "libreoffice",
    name: "LibreOffice",
    category: "Office productivity",
    description: "An open-source desktop suite for documents, spreadsheets and presentations.",
    url: "https://www.libreoffice.org/",
    platforms: ["Windows", "Linux", "macOS"],
    pricing: "Free",
    openSource: true,
    tags: ["document", "word processor", "spreadsheet", "excel", "presentation", "office", "offline", "privacy"],
    bestFor: ["edit documents offline", "work with spreadsheets", "create presentations"],
    strengths: ["Free and open source", "Desktop-first and works offline"],
    limitations: ["Collaboration experience differs from cloud office suites"],
  },
  {
    id: "pdf24",
    name: "PDF24 Tools",
    category: "PDF utilities",
    description: "A collection of tools for merging, splitting, compressing and converting PDFs.",
    url: "https://tools.pdf24.org/",
    platforms: ["Web", "Windows"],
    pricing: "Free",
    openSource: false,
    tags: ["pdf", "merge", "split", "compress", "convert", "document", "edit"],
    bestFor: ["merge pdf files", "compress a pdf", "convert documents to pdf"],
    strengths: ["Many common PDF operations", "Free to use for common tasks"],
    limitations: ["Check privacy requirements before uploading sensitive documents to online tools"],
  },
  {
    id: "vscode",
    name: "Visual Studio Code",
    category: "Code editor",
    description: "A versatile source-code editor with extensions, debugging and Git support.",
    url: "https://code.visualstudio.com/",
    platforms: ["Windows", "Linux", "macOS"],
    pricing: "Free",
    openSource: false,
    tags: ["code", "coding", "programming", "editor", "development", "javascript", "python", "web", "developer"],
    bestFor: ["write code", "build software", "edit programming projects"],
    strengths: ["Large extension ecosystem", "Useful debugging and Git integrations"],
    limitations: ["Some advanced workflows need extensions and configuration"],
  },
  {
    id: "n8n",
    name: "n8n",
    category: "Automation",
    description: "Build visual workflows that connect apps, APIs and services.",
    url: "https://n8n.io/",
    platforms: ["Web", "Windows", "Linux", "macOS"],
    pricing: "Freemium",
    openSource: false,
    tags: ["automation", "workflow", "integration", "api", "no code", "developer", "agent"],
    bestFor: ["automate repetitive tasks", "connect apps", "build api workflows"],
    strengths: ["Visual workflow builder", "Can be self-hosted"],
    limitations: ["Self-hosting and complex workflows require technical setup"],
  },
];

const synonyms: Record<string, string[]> = {
  build: ["create", "make", "develop"],
  create: ["build", "make", "design"],
  website: ["web", "site", "frontend", "hosting", "deployment"],
  web: ["website", "site", "frontend"],
  image: ["photo", "picture", "graphic", "visual"],
  generate: ["create", "make", "ai"],
  pdf: ["document", "merge", "split", "compress", "convert"],
  edit: ["modify", "change", "design"],
  code: ["coding", "programming", "developer", "editor"],
  automate: ["automation", "workflow", "integration"],
  free: ["no cost", "open source"],
  private: ["privacy", "offline", "local"],
};

function words(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9.+#\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2);
}

function expandTerms(task: string): Set<string> {
  const terms = new Set(words(task));

  for (const term of [...terms]) {
    for (const synonym of synonyms[term] ?? []) {
      terms.add(synonym);
    }
  }

  return terms;
}

function isAllowedByBudget(tool: CatalogueTool, budget: Budget): boolean {
  if (budget === "Free only") return tool.pricing === "Free";
  if (budget === "Free or freemium") return tool.pricing !== "Paid";
  return true;
}

function preferenceBonus(tool: CatalogueTool, preference: Preference): number {
  if (preference === "Open source") return tool.openSource ? 15 : -100;
  if (preference === "Easy to use") {
    return ["canva", "pdf24", "vercel"].includes(tool.id) ? 8 : 0;
  }
  if (preference === "Privacy focused") {
    return tool.openSource && tool.platforms.some((item) => item !== "Web") ? 10 : -3;
  }
  if (preference === "Developer friendly") {
    return ["vscode", "vercel", "github-pages", "n8n"].includes(tool.id) ? 10 : 0;
  }
  return 0;
}

export function getRecommendations(input: SearchRequirements): Recommendation[] {
  const terms = expandTerms(input.task);
  const results: Recommendation[] = [];

  for (const tool of catalogue) {
    if (!isAllowedByBudget(tool, input.budget)) continue;
    if (input.platform !== "Any platform" && !tool.platforms.includes(input.platform)) continue;

    const searchableText = [
      tool.category,
      tool.description,
      ...tool.tags,
      ...tool.bestFor,
    ].join(" ").toLowerCase();

    const matchedTerms = [...terms].filter((term) => searchableText.includes(term));
    const exactPhraseMatches = tool.bestFor.filter((phrase) =>
      input.task.toLowerCase().includes(phrase),
    );

    const relevance = Math.min(70, matchedTerms.length * 11 + exactPhraseMatches.length * 12);
    const preference = preferenceBonus(tool, input.preference);
    const score = Math.max(0, Math.min(99, relevance + preference + (tool.openSource ? 3 : 0)));

    if (score < 12) continue;

    const reasons: string[] = [];
    if (matchedTerms.length) {
      reasons.push("Matches task terms: " + matchedTerms.slice(0, 4).join(", "));
    }
    if (input.budget !== "Any budget") {
      reasons.push("Fits your selected budget preference");
    }
    if (input.platform !== "Any platform") {
      reasons.push("Available for your selected platform");
    }
    if (input.preference === "Open source" && tool.openSource) {
      reasons.push("Open-source software");
    } else if (input.preference !== "No preference" && preference > 0) {
      reasons.push("Aligns with your selected preference");
    }

    results.push({ ...tool, score, reasons });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 5);
}

export const catalogueSize = catalogue.length;


// Catalogue browsing helpers. These read the same curated data used by recommendations.
export function getCatalogueCategories(): string[] {
  return [...new Set(catalogue.map((tool) => tool.category))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function getToolsByCategory(category: string): CatalogueTool[] {
  return catalogue.filter((tool) => tool.category === category);
}

export function getAllCatalogueTools(): CatalogueTool[] {
  return [...catalogue];
}

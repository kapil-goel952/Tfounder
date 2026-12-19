export type Budget = "Any budget" | "Free only" | "Free or freemium" | "Paid is okay";

export type Platform =
  | "Any platform"
  | "Web"
  | "Windows"
  | "Linux"
  | "macOS"
  | "Android"
  | "iOS"
  | "API"
  | "Cloud"
  | "Self-hosted";

export type Preference =
  | "No preference"
  | "Open source"
  | "Easy to use"
  | "Privacy focused"
  | "Developer friendly";

export type PricingProfile =
  | "Free"
  | "Freemium"
  | "Paid"
  | "Usage-based"
  | "Open source"
  | "Mixed";

export type ExpertiseLevel = "Beginner" | "Intermediate" | "Advanced" | "Mixed";

export type CatalogueTool = {
  id: string;
  name: string;
  vendor: string;
  productType: string;
  category: string;
  subcategory: string;
  description: string;
  url: string;
  pricing: PricingProfile;
  pricingDetails: string;
  pricingUrl: string;
  hasFreePlan: boolean;
  openSource: boolean;
  selfHostable: boolean;
  platforms: Exclude<Platform, "Any platform">[];
  deployment: string[];
  expertise: ExpertiseLevel;
  intents: string[];
  capabilities: string[];
  inputs: string[];
  outputs: string[];
  audiences: string[];
  tags: string[];
  bestFor: string[];
  strengths: string[];
  limitations: string[];
  alternatives: string[];
  sourceUrls: string[];
  lastVerified: string | null;
  evidenceNote: string;
};

export type SearchRequirements = {
  task: string;
  budget: Budget;
  platform: Platform;
  preference: Preference;
  aiExtracted?: boolean;
  preferredBudget?: "free_only" | "free_or_freemium";
  taskTypes?: string[];
  requiredPlatforms?: Exclude<Platform, "Any platform">[];
  preferredPlatforms?: Exclude<Platform, "Any platform">[];
  excludedPlatforms?: Exclude<Platform, "Any platform">[];
  requiredDeployments?: string[];
  preferredDeployments?: string[];
  excludedDeployments?: string[];
  requiredCapabilities?: string[];
  preferredCapabilities?: string[];
  excludedCapabilities?: string[];
  requireOpenSource?: boolean;
  preferOpenSource?: boolean;
};

export type Recommendation = CatalogueTool & {
  score: number;
  reasons: string[];
};

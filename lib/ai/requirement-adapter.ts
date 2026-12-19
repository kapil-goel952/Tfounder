import type {
  Budget,
  Platform,
  Preference,
  SearchRequirements,
} from "@/lib/catalogue-types";
import type {
  DeploymentMode,
  RequirementExtraction,
  RequirementPlatform,
} from "./requirements";

type ManualFilters = {
  budget: Budget;
  platform: Platform;
  preference: Preference;
};

const platformMap: Record<RequirementPlatform, Exclude<Platform, "Any platform">> = {
  web: "Web",
  windows: "Windows",
  linux: "Linux",
  macos: "macOS",
  android: "Android",
  ios: "iOS",
  api: "API",
  cloud: "Cloud",
  self_hosted: "Self-hosted",
};

const deploymentMap: Record<DeploymentMode, string> = {
  hosted: "hosted",
  desktop_app: "desktop-app",
  mobile_app: "mobile-app",
  cloud_api: "cloud-api",
  self_hosted: "self-hosted",
  local_first: "local-first",
  library: "library",
};

function mapBudget(extraction: RequirementExtraction, manualBudget: Budget): Budget {
  if (manualBudget !== "Any budget") return manualBudget;
  if (!extraction.constraints.budget.strict) return "Any budget";

  switch (extraction.constraints.budget.value) {
    case "free_only":
      return "Free only";
    case "free_or_freemium":
      return "Free or freemium";
    case "paid_acceptable":
      return "Paid is okay";
    default:
      return "Any budget";
  }
}

export function createRecommendationInput(
  originalPrompt: string,
  extraction: RequirementExtraction,
  manual: ManualFilters,
): SearchRequirements {
  const { constraints, preferences } = extraction;
  const includedPlatforms = constraints.platforms.include.map((item) => platformMap[item]);
  const excludedPlatforms = constraints.platforms.exclude.map((item) => platformMap[item]);
  const includedDeployments = constraints.deployment.include.map((item) => deploymentMap[item]);
  const excludedDeployments = constraints.deployment.exclude.map((item) => deploymentMap[item]);

  const inferredPreference: Preference =
    manual.preference !== "No preference"
      ? manual.preference
      : constraints.openSource.value === "required"
        ? "Open source"
        : preferences.expertise === "beginner" || preferences.coding === "no_code"
          ? "Easy to use"
          : preferences.priorities.includes("privacy")
            ? "Privacy focused"
            : preferences.coding === "code_ok"
              ? "Developer friendly"
              : "No preference";

  const task = [
    originalPrompt,
    extraction.goal,
    ...extraction.taskTypes.map((item) => item.replace(/-/g, " ")),
    ...preferences.requiredCapabilities,
    ...preferences.preferredCapabilities,
    ...preferences.excludedCapabilities,
    ...preferences.priorities.map((item) => item.replace(/_/g, " ")),
    ...extraction.assumptions,
  ].filter(Boolean).join(" ");

  return {
    task,
    budget: mapBudget(extraction, manual.budget),
    preferredBudget: !constraints.budget.strict &&
      (constraints.budget.value === "free_only" || constraints.budget.value === "free_or_freemium")
      ? constraints.budget.value
      : undefined,
    platform: manual.platform,
    preference: inferredPreference,
    aiExtracted: true,
    taskTypes: extraction.taskTypes,
    requiredPlatforms: constraints.platforms.strict ? includedPlatforms : [],
    preferredPlatforms: constraints.platforms.strict ? [] : includedPlatforms,
    excludedPlatforms,
    requiredDeployments: constraints.deployment.strict ? includedDeployments : [],
    preferredDeployments: constraints.deployment.strict ? [] : includedDeployments,
    excludedDeployments,
    requiredCapabilities: preferences.requiredCapabilities,
    preferredCapabilities: preferences.preferredCapabilities,
    excludedCapabilities: preferences.excludedCapabilities,
    requireOpenSource: constraints.openSource.value === "required",
    preferOpenSource: constraints.openSource.value === "preferred",
  };
}

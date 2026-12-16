export const REQUIREMENTS_SCHEMA_VERSION = "1.0" as const;

export type RequirementPlatform =
  | "web"
  | "windows"
  | "linux"
  | "macos"
  | "android"
  | "ios"
  | "api"
  | "cloud"
  | "self_hosted";

export type DeploymentMode =
  | "hosted"
  | "desktop_app"
  | "mobile_app"
  | "cloud_api"
  | "self_hosted"
  | "local_first"
  | "library";

export type BudgetRequirement = {
  value: "free_only" | "free_or_freemium" | "paid_acceptable" | "unknown";
  strict: boolean;
  evidence: string | null;
};

export type SetRequirement<T extends string> = {
  include: T[];
  exclude: T[];
  strict: boolean;
  evidence: string | null;
};

export type OpenSourceRequirement = {
  value: "required" | "preferred" | "no_preference";
  strict: boolean;
  evidence: string | null;
};

export type UserRequirements = {
  schemaVersion: typeof REQUIREMENTS_SCHEMA_VERSION;
  status: "ready" | "needs_clarification";
  goal: string;
  taskTypes: string[];
  constraints: {
    budget: BudgetRequirement;
    platforms: SetRequirement<RequirementPlatform>;
    openSource: OpenSourceRequirement;
    deployment: SetRequirement<DeploymentMode>;
  };
  preferences: {
    coding: "no_code" | "low_code" | "code_ok" | "unknown";
    expertise: "beginner" | "intermediate" | "advanced" | "unknown";
    requiredCapabilities: string[];
    preferredCapabilities: string[];
    excludedCapabilities: string[];
    priorities: string[];
  };
  clarification: {
    needed: boolean;
    questions: Array<{
      id: string;
      question: string;
      reason: string;
      options: string[];
    }>;
  };
  assumptions: string[];
};

const platforms: RequirementPlatform[] = [
  "web", "windows", "linux", "macos", "android", "ios", "api", "cloud", "self_hosted",
];
const deployments: DeploymentMode[] = [
  "hosted", "desktop_app", "mobile_app", "cloud_api", "self_hosted", "local_first", "library",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isEnum<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === "string" && allowed.includes(value as T);
}

export function validateUserRequirements(value: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(value)) return ["Requirements must be a JSON object."];

  if (value.schemaVersion !== REQUIREMENTS_SCHEMA_VERSION) errors.push("schemaVersion must be \"1.0\".");
  if (!isEnum(value.status, ["ready", "needs_clarification"])) errors.push("status is invalid.");
  if (typeof value.goal !== "string" || !value.goal.trim()) errors.push("goal must be a non-empty string.");
  if (!isStringArray(value.taskTypes)) errors.push("taskTypes must be an array of strings.");

  const constraints = value.constraints;
  if (!isRecord(constraints)) {
    errors.push("constraints must be an object.");
  } else {
    const budget = constraints.budget;
    if (!isRecord(budget) || !isEnum(budget.value, ["free_only", "free_or_freemium", "paid_acceptable", "unknown"]) ||
      typeof budget.strict !== "boolean" || !(typeof budget.evidence === "string" || budget.evidence === null)) {
      errors.push("constraints.budget is invalid.");
    }

    const openSource = constraints.openSource;
    if (!isRecord(openSource) || !isEnum(openSource.value, ["required", "preferred", "no_preference"]) ||
      typeof openSource.strict !== "boolean" || !(typeof openSource.evidence === "string" || openSource.evidence === null)) {
      errors.push("constraints.openSource is invalid.");
    }

    for (const [key, allowed] of [["platforms", platforms], ["deployment", deployments]] as const) {
      const requirement = constraints[key];
      if (!isRecord(requirement) || !isStringArray(requirement.include) || !isStringArray(requirement.exclude) ||
        !requirement.include.every((item) => allowed.includes(item as never)) ||
        !requirement.exclude.every((item) => allowed.includes(item as never)) ||
        typeof requirement.strict !== "boolean" ||
        !(typeof requirement.evidence === "string" || requirement.evidence === null)) {
        errors.push(`constraints.${key} is invalid.`);
      }
    }
  }

  const preferences = value.preferences;
  if (!isRecord(preferences)) {
    errors.push("preferences must be an object.");
  } else {
    if (!isEnum(preferences.coding, ["no_code", "low_code", "code_ok", "unknown"])) errors.push("preferences.coding is invalid.");
    if (!isEnum(preferences.expertise, ["beginner", "intermediate", "advanced", "unknown"])) errors.push("preferences.expertise is invalid.");
    for (const key of ["requiredCapabilities", "preferredCapabilities", "excludedCapabilities", "priorities"]) {
      if (!isStringArray(preferences[key])) errors.push(`preferences.${key} must be an array of strings.`);
    }
  }

  const clarification = value.clarification;
  if (!isRecord(clarification) || typeof clarification.needed !== "boolean" || !Array.isArray(clarification.questions)) {
    errors.push("clarification is invalid.");
  } else {
    clarification.questions.forEach((question, index) => {
      if (!isRecord(question) || typeof question.id !== "string" || typeof question.question !== "string" ||
        typeof question.reason !== "string" || !isStringArray(question.options)) {
        errors.push(`clarification.questions[${index}] is invalid.`);
      }
    });
    if (clarification.needed !== (clarification.questions.length > 0)) {
      errors.push("clarification.needed must match whether questions are present.");
    }
  }

  if (!isStringArray(value.assumptions)) errors.push("assumptions must be an array of strings.");
  if (value.status === "needs_clarification" && isRecord(clarification) && clarification.needed !== true) {
    errors.push("needs_clarification status requires clarification.needed to be true.");
  }

  return errors;
}

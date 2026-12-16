export const REQUIREMENTS_SCHEMA_VERSION = "1.0" as const;

export const REQUIREMENT_PLATFORMS = [
  "web", "windows", "linux", "macos", "android", "ios", "api", "cloud", "self_hosted",
] as const;

export const DEPLOYMENT_MODES = [
  "hosted", "desktop_app", "mobile_app", "cloud_api", "self_hosted", "local_first", "library",
] as const;

export const REQUIREMENT_PRIORITIES = [
  "cost", "privacy", "ease_of_use", "performance", "customization", "reliability", "integration",
] as const;

export type RequirementPlatform = (typeof REQUIREMENT_PLATFORMS)[number];
export type DeploymentMode = (typeof DEPLOYMENT_MODES)[number];
export type RequirementPriority = (typeof REQUIREMENT_PRIORITIES)[number];
export type RequirementStatus = "ready" | "needs_clarification";
export type BudgetValue = "free_only" | "free_or_freemium" | "paid_acceptable" | "unknown";
export type OpenSourceValue = "required" | "preferred" | "no_preference";

export type BudgetRequirement = {
  value: BudgetValue;
  strict: boolean;
  evidence: string | null;
};

export type SetRequirement<T extends string> = {
  include: T[];
  exclude: T[];
  strict: boolean;
  evidence: string | null;
};

export type PlatformRequirement = SetRequirement<RequirementPlatform>;
export type DeploymentRequirement = SetRequirement<DeploymentMode>;

export type OpenSourceRequirement = {
  value: OpenSourceValue;
  strict: boolean;
  evidence: string | null;
};

export type RequirementQuestion = {
  id: string;
  question: string;
  reason: string;
  options: string[];
};

export type RequirementExtraction = {
  schemaVersion: typeof REQUIREMENTS_SCHEMA_VERSION;
  status: RequirementStatus;
  goal: string;
  taskTypes: string[];
  constraints: {
    budget: BudgetRequirement;
    platforms: PlatformRequirement;
    openSource: OpenSourceRequirement;
    deployment: DeploymentRequirement;
  };
  preferences: {
    coding: "no_code" | "low_code" | "code_ok" | "unknown";
    expertise: "beginner" | "intermediate" | "advanced" | "unknown";
    requiredCapabilities: string[];
    preferredCapabilities: string[];
    excludedCapabilities: string[];
    priorities: RequirementPriority[];
  };
  clarification: {
    needed: boolean;
    questions: RequirementQuestion[];
  };
  assumptions: string[];
};

export type RequirementValidation =
  | { valid: true; data: RequirementExtraction }
  | { valid: false; errors: string[] };

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOnlyKeys(value: UnknownRecord, allowed: readonly string[]): boolean {
  return Object.keys(value).every((key) => allowed.includes(key));
}

function isString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}

function isEnum<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === "string" && allowed.includes(value as T);
}

function isEvidence(value: unknown): value is string | null {
  return value === null || isString(value);
}

function validateSetRequirement<T extends string>(
  value: unknown,
  allowed: readonly T[],
  path: string,
  errors: string[],
): value is SetRequirement<T> {
  if (!isRecord(value) ||
    !hasOnlyKeys(value, ["include", "exclude", "strict", "evidence"]) ||
    !Array.isArray(value.include) ||
    !Array.isArray(value.exclude) ||
    !value.include.every((item) => isEnum(item, allowed)) ||
    !value.exclude.every((item) => isEnum(item, allowed)) ||
    typeof value.strict !== "boolean" ||
    !isEvidence(value.evidence)) {
    errors.push(`${path} is invalid.`);
    return false;
  }

  // The arrays were validated above; capture their narrowed element types
  // before entering the callback, where TypeScript does not retain property narrowing.
  const includedValues = value.include as T[];
  const excludedValues = value.exclude as T[];
  const overlap = includedValues.filter((item) => excludedValues.includes(item));
  if (overlap.length > 0) {
    errors.push(`${path} cannot include and exclude the same values: ${overlap.join(", ")}.`);
    return false;
  }
  return true;
}

export function validateRequirementExtraction(value: unknown): RequirementValidation {
  const errors: string[] = [];
  if (!isRecord(value)) {
    return { valid: false, errors: ["Requirements must be a JSON object."] };
  }

  if (!hasOnlyKeys(value, [
    "schemaVersion", "status", "goal", "taskTypes", "constraints",
    "preferences", "clarification", "assumptions",
  ])) errors.push("Requirements contain unsupported top-level fields.");

  if (value.schemaVersion !== REQUIREMENTS_SCHEMA_VERSION) {
    errors.push(`schemaVersion must be "${REQUIREMENTS_SCHEMA_VERSION}".`);
  }
  if (!isEnum(value.status, ["ready", "needs_clarification"])) {
    errors.push("status is invalid.");
  }
  if (!isString(value.goal)) errors.push("goal must be a non-empty string.");
  if (!isStringArray(value.taskTypes)) errors.push("taskTypes must be an array of non-empty strings.");

  const constraints = value.constraints;
  if (!isRecord(constraints) ||
    !hasOnlyKeys(constraints, ["budget", "platforms", "openSource", "deployment"])) {
    errors.push("constraints must contain only budget, platforms, openSource, and deployment.");
  } else {
    const budget = constraints.budget;
    if (!isRecord(budget) ||
      !hasOnlyKeys(budget, ["value", "strict", "evidence"]) ||
      !isEnum(budget.value, ["free_only", "free_or_freemium", "paid_acceptable", "unknown"]) ||
      typeof budget.strict !== "boolean" ||
      !isEvidence(budget.evidence)) {
      errors.push("constraints.budget is invalid.");
    }

    const openSource = constraints.openSource;
    if (!isRecord(openSource) ||
      !hasOnlyKeys(openSource, ["value", "strict", "evidence"]) ||
      !isEnum(openSource.value, ["required", "preferred", "no_preference"]) ||
      typeof openSource.strict !== "boolean" ||
      !isEvidence(openSource.evidence)) {
      errors.push("constraints.openSource is invalid.");
    }

    validateSetRequirement(constraints.platforms, REQUIREMENT_PLATFORMS, "constraints.platforms", errors);
    validateSetRequirement(constraints.deployment, DEPLOYMENT_MODES, "constraints.deployment", errors);
  }

  const preferences = value.preferences;
  if (!isRecord(preferences) ||
    !hasOnlyKeys(preferences, [
      "coding", "expertise", "requiredCapabilities", "preferredCapabilities",
      "excludedCapabilities", "priorities",
    ])) {
    errors.push("preferences must contain only the supported preference fields.");
  } else {
    if (!isEnum(preferences.coding, ["no_code", "low_code", "code_ok", "unknown"])) {
      errors.push("preferences.coding is invalid.");
    }
    if (!isEnum(preferences.expertise, ["beginner", "intermediate", "advanced", "unknown"])) {
      errors.push("preferences.expertise is invalid.");
    }
    for (const key of ["requiredCapabilities", "preferredCapabilities", "excludedCapabilities"] as const) {
      if (!isStringArray(preferences[key])) {
        errors.push(`preferences.${key} must be an array of non-empty strings.`);
      }
    }
    if (!Array.isArray(preferences.priorities) ||
      !preferences.priorities.every((item) => isEnum(item, REQUIREMENT_PRIORITIES))) {
      errors.push("preferences.priorities contains an unsupported value.");
    }
  }

  const clarification = value.clarification;
  if (!isRecord(clarification) ||
    !hasOnlyKeys(clarification, ["needed", "questions"]) ||
    typeof clarification.needed !== "boolean" ||
    !Array.isArray(clarification.questions)) {
    errors.push("clarification is invalid.");
  } else {
    const questionIds = new Set<string>();
    clarification.questions.forEach((question, index) => {
      if (!isRecord(question) ||
        !hasOnlyKeys(question, ["id", "question", "reason", "options"]) ||
        !isString(question.id) ||
        !isString(question.question) ||
        !isString(question.reason) ||
        !isStringArray(question.options)) {
        errors.push(`clarification.questions[${index}] is invalid.`);
      } else if (questionIds.has(question.id)) {
        errors.push(`clarification.questions[${index}] has a duplicate id.`);
      } else {
        questionIds.add(question.id);
      }
    });

    if (clarification.needed !== (clarification.questions.length > 0)) {
      errors.push("clarification.needed must match whether questions are present.");
    }
    if (value.status === "needs_clarification" && !clarification.needed) {
      errors.push("needs_clarification status requires clarification.needed to be true.");
    }
    if (value.status === "ready" && clarification.needed) {
      errors.push("ready status cannot contain unresolved clarification questions.");
    }
  }

  if (!isStringArray(value.assumptions)) {
    errors.push("assumptions must be an array of non-empty strings.");
  }

  if (errors.length > 0) return { valid: false, errors };
  return { valid: true, data: value as unknown as RequirementExtraction };
}

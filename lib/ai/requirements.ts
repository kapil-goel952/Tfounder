export type RequirementStatus = "ready" | "needs_clarification";

export type BudgetRequirement = {
  value: "free_only" | "free_or_freemium" | "paid_acceptable" | "unknown";
  strict: boolean;
  evidence: string | null;
};

export type PlatformRequirement = {
  include: string[];
  exclude: string[];
  strict: boolean;
};

export type OpenSourceRequirement = {
  value: "required" | "preferred" | "no_preference";
  strict: boolean;
  evidence: string | null;
};

export type DeploymentRequirement = {
  include: string[];
  exclude: string[];
  strict: boolean;
};

export type RequirementQuestion = {
  id: string;
  question: string;
  reason: string;
  options: string[];
};

export type RequirementExtraction = {
  schemaVersion: "1.0";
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
    priorities: Array<
      "cost" | "privacy" | "ease_of_use" | "performance" | "customization" | "reliability" | "integration"
    >;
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

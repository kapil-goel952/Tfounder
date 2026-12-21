export type CommonNeed = {
  id: string;
  label: string;
  description: string;
  prompt: string;
  expectedToolIds: readonly string[];
};

/**
 * Curated starting points for recurring software-discovery tasks.
 * These are editorial shortcuts, not popularity rankings or usage statistics.
 */
export const commonNeeds = [
  {
    id: "free-portfolio-website",
    label: "Build a free website",
    description: "Publish a personal portfolio without a hosting subscription.",
    prompt: "I want to build a personal portfolio website without spending money.",
    expectedToolIds: ["github-pages"],
  },
  {
    id: "coding-assistance",
    label: "Get coding help",
    description: "Find coding assistants for writing, debugging and understanding code.",
    prompt: "Help me write and debug code for a small application.",
    expectedToolIds: ["github-copilot", "cursor", "chatgpt", "claude"],
  },
  {
    id: "study-from-documents",
    label: "Study from documents",
    description: "Ask questions and prepare study material from your own PDFs and notes.",
    prompt: "I want to study from my PDFs and ask questions using the documents I provide.",
    expectedToolIds: ["notebooklm"],
  },
  {
    id: "open-source-photo-editor",
    label: "Edit photos on Linux",
    description: "Find an open-source desktop photo editor that works locally.",
    prompt: "Find an open-source photo editor for editing pictures on Linux.",
    expectedToolIds: ["gimp"],
  },
  {
    id: "rest-api-testing",
    label: "Test an API",
    description: "Build HTTP requests, inspect responses and test REST endpoints.",
    prompt: "I need to send HTTP requests and test REST API endpoints.",
    expectedToolIds: ["postman"],
  },
  {
    id: "app-backend",
    label: "Set up an app backend",
    description: "Find an open-source backend with authentication and database features.",
    prompt: "I need an open-source backend with authentication and a database for my app.",
    expectedToolIds: ["supabase"],
  },
  {
    id: "team-communication",
    label: "Coordinate a small team",
    description: "Find team messaging software for conversations and work updates.",
    prompt: "Our small team needs a place to chat and share work updates.",
    expectedToolIds: ["slack"],
  },
] as const satisfies readonly CommonNeed[];

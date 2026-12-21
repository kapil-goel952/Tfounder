"use client";

import { useState } from "react";
import { commonNeeds, type CommonNeed } from "@/data/common-needs";
import { createRecommendationInput } from "@/lib/ai/requirement-adapter";
import { extractRequirementsInBrowser } from "@/lib/ai/requirement-client";
import { REQUIREMENT_MODEL_CONFIG } from "@/lib/ai/model-config";
import type { RequirementExtraction } from "@/lib/ai/requirements";
import {
  catalogueSize,
  getAllCatalogueTools,
  getCatalogueCategories,
  getRecommendations,
  getToolsByCategory,
  getCatalogueToolById,
  type Budget,
  type CatalogueTool,
  type Platform,
  type Preference,
  type Recommendation,
} from "@/lib/recommendations";

const examples = [
  "I want to build a website without spending money",
  "Find an AI that can generate realistic product images",
  "I need a free tool to edit and manage PDF files",
  "Find the best open-source code editor",
];

export default function Home() {
  const [task, setTask] = useState("");
  const [budget, setBudget] = useState<Budget>("Any budget");
  const [platform, setPlatform] = useState<Platform>("Any platform");
  const [preference, setPreference] = useState<Preference>("No preference");
  const [useBrowserAi, setUseBrowserAi] = useState(false);
  const [results, setResults] = useState<Recommendation[] | null>(null);
  const [searchedTask, setSearchedTask] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedCommonNeedId, setSelectedCommonNeedId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiStatus, setAiStatus] = useState("");
  const [aiError, setAiError] = useState("");
  const [usedAi, setUsedAi] = useState(false);
  const [requirementExtraction, setRequirementExtraction] = useState<RequirementExtraction | null>(null);
  const [comparisonIds, setComparisonIds] = useState<string[]>([]);
  const categories = getCatalogueCategories();
  const selectedTools: CatalogueTool[] =
    selectedCategory === "All tools"
      ? getAllCatalogueTools()
      : selectedCategory
        ? getToolsByCategory(selectedCategory)
        : [];

  const comparedTools = results?.filter((tool) => comparisonIds.includes(tool.id)) ?? [];
  const comparisonRows: Array<{ label: string; value: (tool: CatalogueTool) => string }> = [
    { label: "Product type", value: (tool) => tool.productType },
    { label: "Pricing model", value: (tool) => tool.pricing },
    { label: "Free tier", value: (tool) => tool.hasFreePlan ? "Available" : "Not listed" },
    { label: "Open source", value: (tool) => tool.openSource ? "Yes" : "No" },
    { label: "Platforms", value: (tool) => tool.platforms.join(", ") },
    { label: "Deployment", value: (tool) => tool.deployment.join(", ") },
    { label: "Skill level", value: (tool) => tool.expertise },
    { label: "Strengths", value: (tool) => tool.strengths.join(" · ") },
    { label: "Limitations", value: (tool) => tool.limitations.join(" · ") },
  ];

  function toggleComparison(toolId: string) {
    setComparisonIds((current) => {
      if (current.includes(toolId)) return current.filter((id) => id !== toolId);
      if (current.length >= 3) return current;
      return [...current, toolId];
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = task.trim();
    if (!prompt || isAnalyzing) return;

    setSearchedTask(prompt);
    setComparisonIds([]);
    setResults(null);
    setAiError("");
    setRequirementExtraction(null);
    setUsedAi(false);

    // Keep the lightweight deterministic search as the default path.
    // The browser model is only loaded after the user explicitly opts in.
    if (!useBrowserAi) {
      setResults(getRecommendations({ task: prompt, budget, platform, preference }));
      setAiStatus("");
      return;
    }

    setAiStatus("Preparing browser AI...");
    setIsAnalyzing(true);

    try {
      const extraction = await extractRequirementsInBrowser(prompt, setAiStatus);
      setRequirementExtraction(extraction);
      setUsedAi(true);

      if (extraction.status === "needs_clarification") {
        setAiStatus("A little more detail is needed before matching solutions.");
        return;
      }

      const recommendationInput = createRecommendationInput(prompt, extraction, {
        budget,
        platform,
        preference,
      });
      setResults(getRecommendations(recommendationInput));
      setAiStatus("Requirements understood. Recommendations are ranked from the ToolCompass catalogue.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown browser AI error.";
      setAiError("AI analysis could not be completed (" + message + "). Standard search is being used instead.");
      setRequirementExtraction(null);
      setUsedAi(false);
      setResults(getRecommendations({ task: prompt, budget, platform, preference }));
      setAiStatus("");
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleExample(example: string) {
    setComparisonIds([]);
    setSelectedCommonNeedId(null);
    setTask(example);
    setResults(null);
    setRequirementExtraction(null);
    setAiError("");
    setAiStatus("");
    setUsedAi(false);
  }
  function handleCommonNeed(need: CommonNeed) {
    if (isAnalyzing) return;
    const prompt = need.prompt;
    setComparisonIds([]);

    // A common-need shortcut always uses the lightweight catalogue matcher.
    setUseBrowserAi(false);
    setTask(prompt);
    setSearchedTask(prompt);
    setSelectedCommonNeedId(need.id);
    setSelectedCategory(null);
    setResults(getRecommendations({ task: prompt, budget, platform, preference }));
    setRequirementExtraction(null);
    setAiError("");
    setAiStatus("");
    setUsedAi(false);
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
              T
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">ToolCompass</h1>
              <p className="text-xs text-slate-500">Intelligent Solution Discovery</p>
            </div>
          </div>
          <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
            Catalogue & Recommender · v2
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 pb-20 pt-16 sm:pt-20">
        <div className="mb-10 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            Discover the right digital solution
          </div>
          <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Stop searching for tools.
            <br />
            <span className="text-blue-600">Start finding solutions.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-500">
            Tell us what you want to accomplish. ToolCompass matches your task
            with software, AI tools and open-source solutions that fit your needs.
          </p>
        </div>

        <section className="mb-14">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Explore without searching
              </p>
              <h3 className="mt-1 text-2xl font-bold">Browse by category</h3>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                Explore the catalogue directly. No prompt or AI analysis required.
              </p>
            </div>
            <span className="text-xs text-slate-400">{catalogueSize} catalogue entries</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <button
              type="button"
              onClick={() => setSelectedCategory(selectedCategory === "All tools" ? null : "All tools")}
              aria-pressed={selectedCategory === "All tools"}
              className={`rounded-xl border p-4 text-left transition ${
                selectedCategory === "All tools"
                  ? "border-blue-400 bg-blue-50 ring-2 ring-blue-100"
                  : "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/50"
              }`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-700">
                *
              </span>
              <span className="mt-3 block text-sm font-semibold text-slate-900">All tools</span>
              <span className="mt-1 block text-xs text-slate-500">{catalogueSize} entries</span>
            </button>
            {categories.map((category) => {
              const count = getToolsByCategory(category).length;
              const isSelected = selectedCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(isSelected ? null : category)}
                  aria-pressed={isSelected}
                  className={`rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? "border-blue-400 bg-blue-50 ring-2 ring-blue-100"
                      : "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/50"
                  }`}
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700">
                    {category.charAt(0).toUpperCase()}
                  </span>
                  <span className="mt-3 block text-sm font-semibold text-slate-900">{category}</span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {count} {count === 1 ? "tool" : "tools"}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedCategory && (
            <div className="mt-6" aria-live="polite">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h4 className="text-lg font-semibold">{selectedCategory}</h4>
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className="text-xs font-medium text-blue-600 hover:text-blue-800"
                >
                  Close
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {selectedTools.map((tool) => (
                  <article key={tool.id} className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h5 className="font-semibold text-slate-900">{tool.name}</h5>
                    <p className="mt-1 text-xs text-slate-500">{tool.vendor} · {tool.productType}</p>
                      {tool.openSource && (
                        <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-700">
                          Open source
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{tool.description}</p>
                    <p className="mt-2 text-xs leading-5 text-slate-500">{tool.subcategory}</p>
                    <p className="mt-3 text-xs leading-5 text-slate-600">{tool.pricingDetails}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1">{tool.pricing}</span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1">
                        {tool.platforms.join(" · ")}
                      </span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
                      <a href={tool.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:text-blue-800">
                        Official website ↗
                      </a>
                      <a href={tool.pricingUrl} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-slate-700">
                        Pricing details ↗
                      </a>
                    </div>
                    <p className="mt-2 text-[11px] text-slate-400">
                      {tool.lastVerified ? `Sources checked: ${tool.lastVerified}` : "Some details still need verification"}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="mb-12">
          <div className="mb-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Start with a typical task
            </p>
            <h3 className="mt-1 text-2xl font-bold">Common needs</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Choose a starting point to see matching solutions from the catalogue. These shortcuts use standard search and do not download an AI model.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {commonNeeds.map((need) => {
              const isSelected = selectedCommonNeedId === need.id;
              return (
                <button
                  key={need.id}
                  type="button"
                  disabled={isAnalyzing}
                  aria-pressed={isSelected}
                  onClick={() => handleCommonNeed(need)}
                  className={"rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50 " + (isSelected
                    ? "border-blue-400 bg-blue-50 ring-2 ring-blue-100"
                    : "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/50")}
                >
                  <span className="block text-sm font-semibold text-slate-900">{need.label}</span>
                  <span className="mt-2 block text-xs leading-5 text-slate-500">{need.description}</span>
                  <span className="mt-3 block text-xs font-semibold text-blue-600">Find solutions →</span>
                </button>
              );
            })}
          </div>
        </section>
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-8"
        >
          <div className="mb-5">
            <label htmlFor="task" className="mb-3 block text-sm font-semibold">
              What are you trying to accomplish?
            </label>
            <textarea
              id="task"
              value={task}
              disabled={isAnalyzing}
              onChange={(event) => {
                setSelectedCommonNeedId(null);
                setComparisonIds([]);
                setTask(event.target.value);
                setResults(null);
                setRequirementExtraction(null);
                setAiError("");
                setAiStatus("");
                setUsedAi(false);
              }}
              placeholder="Describe your task, problem or the outcome you want..."
              rows={5}
              className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
            />
            <p className="mt-2 text-xs leading-5 text-slate-400">
              Standard search uses the lightweight ToolCompass catalogue matcher and does not download an AI model.
            </p>
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <input
                type="checkbox"
                checked={useBrowserAi}
                onChange={(event) => {
                  setUseBrowserAi(event.target.checked);
                  setResults(null);
                  setRequirementExtraction(null);
                  setAiError("");
                  setAiStatus("");
                  setUsedAi(false);
                }}
                className="mt-1 h-4 w-4 accent-blue-600"
              />
              <span>
                <span className="block text-sm font-semibold text-slate-800">
                  Enable experimental browser AI (optional)
                </span>
                <span className="mt-1 block text-xs leading-5 text-slate-600">
                  Off by default. This downloads approximately 483–786 MB on first use and may consume substantial memory or run slowly on older computers. Enable it only on a capable device.
                </span>
              </span>
            </label>
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="budget" className="mb-2 block text-sm font-medium text-slate-700">
                Budget
              </label>
              <select
                id="budget"
                value={budget}
                onChange={(event) => setBudget(event.target.value as Budget)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option>Any budget</option>
                <option>Free only</option>
                <option>Free or freemium</option>
                <option>Paid is okay</option>
              </select>
            </div>
            <div>
              <label htmlFor="platform" className="mb-2 block text-sm font-medium text-slate-700">
                Platform
              </label>
              <select
                id="platform"
                value={platform}
                onChange={(event) => setPlatform(event.target.value as Platform)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option>Any platform</option>
                <option>Web</option>
                <option>Windows</option>
                <option>Linux</option>
                <option>macOS</option>
                <option>Android</option>
                <option>iOS</option>
                <option>API</option>
                <option>Cloud</option>
                <option>Self-hosted</option>
              </select>
            </div>
            <div>
              <label htmlFor="preference" className="mb-2 block text-sm font-medium text-slate-700">
                Preference
              </label>
              <select
                id="preference"
                value={preference}
                onChange={(event) => setPreference(event.target.value as Preference)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option>No preference</option>
                <option>Open source</option>
                <option>Easy to use</option>
                <option>Privacy focused</option>
                <option>Developer friendly</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={!task.trim() || isAnalyzing}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isAnalyzing
              ? "Understanding your requirements..."
              : useBrowserAi
                ? "Understand requirements & find solutions"
                : "Find matching solutions"} <span aria-hidden="true">→</span>
          </button>
          <p className="mt-3 text-center text-xs text-slate-400">
            No account required. Just describe what you need.
          </p>
        </form>

        {isAnalyzing && (
          <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800" role="status" aria-live="polite">
            <span className="font-semibold">ToolCompass AI:</span> {aiStatus || "Analysing your request..."}
            <p className="mt-1 text-xs text-blue-700">
              The first visit downloads approximately 483–786 MB of model files to your browser. Keep this tab open while it loads.
            </p>
          </div>
        )}

        {aiError && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
            {aiError}
          </div>
        )}

        {requirementExtraction && (
          <section className="mt-4 rounded-xl border border-slate-200 bg-white p-5" aria-live="polite">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">AI requirement analysis</p>
            <h3 className="mt-1 text-lg font-semibold">What ToolCompass understood</h3>
            <p className="mt-1 text-xs text-slate-400">Model: {REQUIREMENT_MODEL_CONFIG.displayName} · runs in your browser</p>
            <p className="mt-2 text-sm leading-6 text-slate-700">{requirementExtraction.goal}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {requirementExtraction.taskTypes.map((item) => (
                <span key={item} className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">{item.replace(/-/g, " ")}</span>
              ))}
              {requirementExtraction.constraints.budget.value !== "unknown" && (
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                  Budget: {requirementExtraction.constraints.budget.value.replace(/_/g, " ")}
                </span>
              )}
              {requirementExtraction.constraints.openSource.value !== "no_preference" && (
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                  Open source: {requirementExtraction.constraints.openSource.value}
                </span>
              )}
              {requirementExtraction.constraints.platforms.include.map((item) => (
                <span key={item} className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{item}</span>
              ))}
            </div>
            {requirementExtraction.clarification.needed && (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
                <h4 className="font-semibold text-amber-900">A little more detail is needed</h4>
                <ul className="mt-2 space-y-2 text-sm text-amber-900">
                  {requirementExtraction.clarification.questions.map((question) => (
                    <li key={question.id}>
                      <p className="font-medium">{question.question}</p>
                      <p className="text-xs text-amber-800">{question.reason}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-amber-800">Add the missing detail to your request above and submit again.</p>
              </div>
            )}
          </section>
        )}

        <div className="mt-8">
          <p className="mb-3 text-sm font-medium text-slate-500">
            Not sure where to start? Try an example:
          </p>
          <div className="flex flex-wrap gap-2">
            {examples.map((example) => (
              <button
                key={example}
                type="button"
        onClick={() => handleExample(example)}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-left text-xs text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        {results !== null && (
          <section className="mt-10" aria-live="polite">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                  Your results
                </p>
                <h3 className="mt-1 text-2xl font-bold">Solutions worth exploring</h3>
                <p className="mt-1 max-w-2xl text-sm text-slate-500">
                  Matches for: “{searchedTask}”
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-600">
                {results.length} {results.length === 1 ? "match" : "matches"}
              </span>
            </div>

            {comparisonIds.length > 0 && (
              <section className="mb-6 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6" aria-label="Product comparison">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h4 className="text-lg font-bold text-slate-900">Compare selected solutions</h4>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {comparisonIds.length} of 3 selected. Choose at least two results to compare their features and trade-offs.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setComparisonIds([])}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    Clear selection
                  </button>
                </div>
                {comparedTools.length >= 2 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                      <caption className="sr-only">Side-by-side comparison of selected ToolCompass results</caption>
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th scope="col" className="w-36 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Criteria</th>
                          {comparedTools.map((tool) => (
                            <th key={tool.id} scope="col" className="min-w-48 px-3 py-3 align-top font-semibold text-slate-900">
                              <span className="block">{tool.name}</span>
                              <span className="mt-1 block text-xs font-normal text-slate-500">{tool.score}/99 relevance estimate</span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {comparisonRows.map((row) => (
                          <tr key={row.label} className="border-b border-slate-100">
                            <th scope="row" className="px-3 py-3 align-top text-xs font-semibold text-slate-500">{row.label}</th>
                            {comparedTools.map((tool) => (
                              <td key={tool.id} className="px-3 py-3 align-top text-xs leading-5 text-slate-700">{row.value(tool)}</td>
                            ))}
                          </tr>
                        ))}
                        <tr>
                          <th scope="row" className="px-3 py-3 align-top text-xs font-semibold text-slate-500">Official links</th>
                          {comparedTools.map((tool) => (
                            <td key={tool.id} className="px-3 py-3 align-top text-xs leading-5">
                              <a href={tool.url} target="_blank" rel="noreferrer" className="font-semibold text-blue-600 hover:text-blue-800">Website ↗</a>
                              <span className="mx-2 text-slate-300">·</span>
                              <a href={tool.pricingUrl} target="_blank" rel="noreferrer" className="font-semibold text-slate-600 hover:text-slate-800">Pricing ↗</a>
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-800">
                    Select one more solution from the results below to see a side-by-side comparison.
                  </p>
                )}
                <p className="mt-3 text-[11px] leading-5 text-slate-400">
                  This comparison summarizes catalogue records, not independent product testing. Check linked official pages for current plan details.
                </p>
              </section>
            )}

            {results.length > 0 ? (
              <div className="space-y-4">
                {results.map((tool, index) => (
                  <article
                    key={tool.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-medium text-slate-400">
                            #{index + 1} · {tool.category}
                          </span>
                          {tool.openSource && (
                            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                              Open source
                            </span>
                          )}
                        </div>
                        <h4 className="text-lg font-bold">{tool.name}</h4>
                        <p className="mt-1 text-xs text-slate-500">{tool.vendor} · {tool.productType} · {tool.subcategory}</p>
                      </div>
                      <div className="min-w-20 rounded-xl bg-blue-50 px-3 py-2 text-center">
                        <p className="text-lg font-bold text-blue-700">{tool.score}</p>
                        <p className="text-[10px] font-medium uppercase tracking-wide text-blue-600">
                          Match score
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {tool.description}
                    </p>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Why it matched
                        </p>
                        <ul className="space-y-1.5">
                          {tool.reasons.map((reason) => (
                            <li key={reason} className="flex gap-2 text-sm text-slate-600">
                              <span className="text-emerald-600">✓</span>
                              {reason}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Keep in mind
                        </p>
                        <ul className="space-y-1.5">
                          {tool.limitations.map((limitation) => (
                            <li key={limitation} className="flex gap-2 text-sm text-slate-600">
                              <span className="text-amber-600">!</span>
                              {limitation}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1">{tool.pricing}</span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1">
                          {tool.platforms.join(" · ")}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
                        <button
                          type="button"
                          onClick={() => toggleComparison(tool.id)}
                          disabled={!comparisonIds.includes(tool.id) && comparisonIds.length >= 3}
                          aria-pressed={comparisonIds.includes(tool.id)}
                          className="font-semibold text-blue-600 hover:text-blue-800 disabled:cursor-not-allowed disabled:text-slate-300"
                        >
                          {comparisonIds.includes(tool.id) ? "Remove comparison" : "Add to comparison"}
                        </button>
                        <a
                          href={tool.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Official website ↗
                        </a>
                        <a
                          href={tool.pricingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-slate-500 hover:text-slate-700"
                        >
                          Pricing ↗
                        </a>
                      </div>
                    </div>
                    <p className="mt-3 text-xs leading-5 text-slate-500">{tool.pricingDetails}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-500">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1">Skill level: {tool.expertise}</span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1">Deployment: {tool.deployment.join(" · ")}</span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1">Inputs: {tool.inputs.slice(0, 4).join(", ")}</span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1">Outputs: {tool.outputs.slice(0, 4).join(", ")}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {tool.capabilities.slice(0, 5).map((capability) => (
                        <span key={capability} className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] text-blue-700">
                          {capability.replace(/-/g, " ")}
                        </span>
                      ))}
                    </div>
                    {tool.alternatives.length > 0 && (
                      <div className="mt-4 text-xs text-slate-500">
                        <span className="font-semibold text-slate-600">Compare with: </span>
                        {tool.alternatives.map((alternativeId, index) => {
                          const alternative = getCatalogueToolById(alternativeId);
                          if (!alternative) return null;
                          return (
                            <span key={alternativeId}>
                              {index > 0 ? " · " : ""}
                              <a href={alternative.url} target="_blank" rel="noreferrer" className="font-medium text-blue-600 hover:text-blue-800">
                                {alternative.name}
                              </a>
                            </span>
                          );
                        })}
                      </div>
                    )}
                    <p className="mt-3 text-[11px] leading-5 text-slate-400">
                      {tool.lastVerified ? `Sources checked: ${tool.lastVerified}. ${tool.evidenceNote}` : tool.evidenceNote}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
                <h4 className="font-semibold">No strong matches found</h4>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
                  Try describing the outcome in different words, or loosen one of
                  your budget, platform or preference filters. The sample catalogue
                  currently contains {catalogueSize} tools.
                </p>
              </div>
            )}

            <p className="mt-4 text-xs leading-5 text-slate-400">
              {usedAi
                ? "AI extracts your requirements in the browser; the deterministic ToolCompass engine filters and ranks catalogue entries. Fit scores are relevance estimates, not product-quality ratings."
                : "Standard fallback search uses the deterministic ToolCompass matching engine. Fit scores are relevance estimates, not product-quality ratings."}
              {" "}Pricing and limits can change; open the linked official pages before choosing.
            </p>
          </section>
        )}
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 ToolCompass. Find the right solution.</p>
          <p>Built to make digital discovery simpler.</p>
        </div>
      </footer>
    </main>
  );
}

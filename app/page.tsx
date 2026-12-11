
"use client";

import { useState } from "react";

const examples = [
  "I want to build a website without spending money",
  "Find an AI that can generate realistic product images",
  "I need a free tool to edit and manage PDF files",
  "Find the best open-source code editor",
];

export default function Home() {
  const [task, setTask] = useState("");
  const [budget, setBudget] = useState("Any budget");
  const [platform, setPlatform] = useState("Any platform");
  const [preference, setPreference] = useState("No preference");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!task.trim()) return;

    setSubmitted(true);
  }

  function useExample(example: string) {
    setTask(example);
    setSubmitted(false);
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
              T
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                ToolCompass
              </h1>
              <p className="text-xs text-slate-500">
                Intelligent Solution Discovery
              </p>
            </div>
          </div>

          <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
            Early Prototype
          </span>
        </div>
      </header>

      {/* Main content */}
      <section className="mx-auto max-w-4xl px-6 pb-20 pt-20">
        <div className="mb-10 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            Discover the right digital solution
          </div>

          <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Stop searching for tools.
            <br />
            <span className="text-blue-600">
              Start finding solutions.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-500">
            Tell us what you want to accomplish. ToolCompass will help
            you discover software, AI tools, models, APIs and open-source
            solutions that fit your needs.
          </p>
        </div>

        {/* Search form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-8"
        >
          <div className="mb-5">
            <label className="mb-3 block text-sm font-semibold">
              What are you trying to accomplish?
            </label>

            <textarea
              value={task}
              onChange={(e) => {
                setTask(e.target.value);
                setSubmitted(false);
              }}
              placeholder="Describe your task, problem or the outcome you want..."
              rows={5}
              className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
            />
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Budget
              </label>
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option>Any budget</option>
                <option>Free only</option>
                <option>Free or freemium</option>
                <option>Paid is okay</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Platform
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option>Any platform</option>
                <option>Web</option>
                <option>Windows</option>
                <option>Linux</option>
                <option>macOS</option>
                <option>Android</option>
                <option>iOS</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Preference
              </label>
              <select
                value={preference}
                onChange={(e) => setPreference(e.target.value)}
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
            disabled={!task.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Discover solutions
            <span aria-hidden="true">→</span>
          </button>

          <p className="mt-3 text-center text-xs text-slate-400">
            No account required. Just describe what you need.
          </p>
        </form>

        {/* Example prompts */}
        <div className="mt-8">
          <p className="mb-3 text-sm font-medium text-slate-500">
            Not sure where to start? Try an example:
          </p>

          <div className="flex flex-wrap gap-2">
            {examples.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => useExample(example)}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-left text-xs text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        {/* Prototype response */}
        {submitted && (
          <section className="mt-8 rounded-2xl border border-blue-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              <h3 className="font-semibold">Request captured</h3>
            </div>

            <p className="mb-5 text-sm text-slate-500">
              Your input has been collected. The recommendation engine
              has not been connected yet.
            </p>

            <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
              <div>
                <p className="text-xs font-medium text-slate-400">YOUR TASK</p>
                <p className="mt-1">{task}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-medium text-slate-400">BUDGET</p>
                  <p className="mt-1">{budget}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400">PLATFORM</p>
                  <p className="mt-1">{platform}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400">PREFERENCE</p>
                  <p className="mt-1">{preference}</p>
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs text-blue-600">
              Prototype stage: classification and solution matching
              will be added next.
            </p>
          </section>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 ToolCompass. Find the right solution.</p>
          <p>Built to make digital discovery simpler.</p>
        </div>
      </footer>
    </main>
  );
}

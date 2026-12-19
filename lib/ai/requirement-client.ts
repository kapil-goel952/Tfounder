"use client";

import { validateRequirementExtraction, type RequirementExtraction } from "./requirements";

type ProgressCallback = (message: string) => void;

type WorkerMessage =
  | { type: "status"; id: string; message: string }
  | { type: "result"; id: string; data: unknown; device: string; dtype: string }
  | { type: "error"; id: string; message: string };

type PendingRequest = {
  resolve: (value: RequirementExtraction) => void;
  reject: (reason: Error) => void;
  onProgress?: ProgressCallback;
  timeoutId: number;
};

let worker: Worker | null = null;
let requestCounter = 0;
const pending = new Map<string, PendingRequest>();

function rejectPendingRequests(message: string) {
  for (const request of pending.values()) {
    window.clearTimeout(request.timeoutId);
    request.reject(new Error(message));
  }
  pending.clear();
}

function getWorker(): Worker {
  if (typeof window === "undefined" || typeof Worker === "undefined") {
    throw new Error("This browser does not support Web Workers.");
  }

  if (worker) return worker;

  worker = new Worker("/ai/requirement-worker.js", {
    type: "module",
    name: "toolcompass-requirement-ai",
  });

  worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
    const message = event.data;
    const request = pending.get(message.id);
    if (!request) return;

    if (message.type === "status") {
      request.onProgress?.(message.message);
      return;
    }

    window.clearTimeout(request.timeoutId);
    pending.delete(message.id);

    if (message.type === "error") {
      request.reject(new Error(message.message));
      return;
    }

    const validation = validateRequirementExtraction(message.data);
    if (!validation.valid) {
      request.reject(
        new Error("The model returned invalid requirements: " + validation.errors.join("; ")),
      );
      return;
    }

    request.resolve(validation.data);
  };

  worker.onerror = (event) => {
    const message = event.message || "The browser AI worker stopped unexpectedly.";
    rejectPendingRequests(message);
    worker?.terminate();
    worker = null;
  };

  return worker;
}

export function extractRequirementsInBrowser(
  prompt: string,
  onProgress?: ProgressCallback,
): Promise<RequirementExtraction> {
  const trimmedPrompt = prompt.trim();
  if (!trimmedPrompt) {
    return Promise.reject(new Error("Describe what you want to accomplish."));
  }
  if (trimmedPrompt.length > 4000) {
    return Promise.reject(new Error("Please keep the description under 4,000 characters."));
  }

  let activeWorker: Worker;
  try {
    activeWorker = getWorker();
  } catch (error) {
    return Promise.reject(error instanceof Error ? error : new Error("AI worker is unavailable."));
  }

  const id = String(Date.now()) + "-" + String(++requestCounter);

  return new Promise((resolve, reject) => {
    const timeoutId = window.setTimeout(() => {
      pending.delete(id);
      reject(new Error("AI analysis timed out. Try again or use standard search."));
    }, 10 * 60 * 1000);

    pending.set(id, { resolve, reject, onProgress, timeoutId });
    activeWorker.postMessage({ type: "extract", id, prompt: trimmedPrompt });
  });
}

import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || "dummy-key-for-dev",
});

// High-reasoning model for planning & dispatching
export const ORCHESTRATOR_MODEL = process.env.ANTHROPIC_MODEL || "claude-3-haiku-20240307";

// Ultra-fast, cost-effective model for deep research & parsing
export const RESEARCH_MODEL = process.env.ANTHROPIC_RESEARCH_MODEL || "claude-3-haiku-20240307";

// Model fallback candidates list to try if an account returns 404 for a model
export const FALLBACK_MODELS = [
  "claude-sonnet-4-5",
  "claude-haiku-4-5",
  "claude-sonnet-4-5-20250929",
  "claude-haiku-4-5-20251001"
];

// Backward-compatible export alias
export const MODEL = ORCHESTRATOR_MODEL;

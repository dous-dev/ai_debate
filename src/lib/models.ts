/**
 * Centralized model configuration.
 *
 * COST OPTIMIZATION STRATEGY:
 * The two debating agents run on fast, inexpensive models because they produce
 * many short, streamed turns. The Judge runs exactly once on a powerful model,
 * where reasoning quality matters most and the cost impact is minimal.
 *
 * All identifiers use the OpenRouter model-routing format: `vendor/model`.
 * Swap these freely without touching orchestration logic.
 */
export const MODELS = {
  /** Agent 1 (Proponent) — fast & multilingual (llama-3-8b garbles Polish). */
  agent1: "anthropic/claude-3-haiku",
  /** Agent 2 (Sceptic) — fast & multilingual. */
  agent2: "anthropic/claude-3-haiku",
  /** Judge — powerful reasoning model, runs only once. */
  judge: "openai/gpt-4o",
} as const;

/** OpenRouter API base URL, compatible with the OpenAI SDK protocol. */
export const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

/** Hard cap on debate-turn length, enforced both in-prompt and via maxTokens. */
export const MAX_TURN_TOKENS = 520;

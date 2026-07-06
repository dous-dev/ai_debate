import "server-only";
import { createOpenAI } from "@ai-sdk/openai";
import { OPENROUTER_BASE_URL } from "./models";

/**
 * Server-only OpenRouter client.
 *
 * SECURITY: The `server-only` import above causes a build-time error if this
 * module is ever imported into a Client Component, guaranteeing the API key
 * never leaks to the browser.
 *
 * OpenRouter is OpenAI-protocol compatible, so we reuse the official
 * `@ai-sdk/openai` provider and simply repoint its `baseURL`.
 */
export const openrouter = createOpenAI({
  apiKey: process.env.OPENROUTER_API_KEY ?? "",
  baseURL: OPENROUTER_BASE_URL,
  headers: {
    // Optional OpenRouter attribution headers (safe, non-secret).
    "HTTP-Referer": process.env.OPENROUTER_SITE_URL ?? "http://localhost:3000",
    "X-Title": process.env.OPENROUTER_SITE_NAME ?? "AI Debate Simulator",
  },
});

/**
 * Fail fast with a clear message if the key is missing. Called at the start of
 * each Route Handler rather than at module load, to keep builds green.
 */
export function assertApiKey(): void {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error(
      "OPENROUTER_API_KEY is not set. Copy .env.example to .env.local and add your key."
    );
  }
}

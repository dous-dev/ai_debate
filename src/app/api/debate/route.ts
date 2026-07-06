import { streamText } from "ai";
import { assertApiKey, openrouter } from "@/lib/openrouter";
import { MAX_TURN_TOKENS } from "@/lib/models";
import { resolveTurn } from "@/lib/debate";
import { rateLimit } from "@/lib/rate-limit";
import { debateTurnRequestSchema } from "@/lib/schema";

/**
 * POST /api/debate
 *
 * Streams a single debating turn (Agent 1 or Agent 2) back to the client as
 * plain text. The client orchestrates the four sequential turns and, for each,
 * sends only the history that turn actually needs (token optimization).
 *
 * SECURITY: Runs exclusively on the server; the OpenRouter key never reaches
 * the browser.
 */
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request): Promise<Response> {
  const limited = rateLimit(req);
  if (limited) return limited;

  try {
    assertApiKey();
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Server misconfigured" },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = debateTurnRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { model, system, prompt } = resolveTurn(parsed.data);

  const result = streamText({
    model: openrouter(model),
    system,
    prompt,
    // Hard token cap complements the in-prompt "under 150 words" instruction.
    maxTokens: MAX_TURN_TOKENS,
    temperature: 0.65,
  });

  return result.toTextStreamResponse();
}

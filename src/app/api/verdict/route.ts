import { generateObject } from "ai";
import { assertApiKey, openrouter } from "@/lib/openrouter";
import { MODELS } from "@/lib/models";
import { JUDGE_SYSTEM_PROMPT } from "@/lib/prompts";
import {
  detectLanguage,
  formatTranscript,
  judgeLanguageDirective,
} from "@/lib/debate";
import { rateLimit } from "@/lib/rate-limit";
import { verdictSchema, verdictRequestSchema } from "@/lib/schema";

/**
 * POST /api/verdict
 *
 * Runs the Judge exactly once on a powerful model. Unlike the debating turns,
 * this endpoint does NOT stream: it returns a strictly-typed JSON verdict,
 * guaranteed to match `verdictSchema` via the AI SDK's `generateObject`.
 *
 * SECURITY: Server-only; key stays on the server.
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

  const parsed = verdictRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { topic, transcript } = parsed.data;
  const transcriptText = formatTranscript(transcript);
  const directive = judgeLanguageDirective(detectLanguage(topic));

  try {
    const { object } = await generateObject({
      model: openrouter(MODELS.judge),
      schema: verdictSchema,
      system: JUDGE_SYSTEM_PROMPT,
      prompt: `Exact debate question: "${topic}".\n\nFull transcript:\n${transcriptText}\n\nEvaluate both sides objectively. Note if either agent drifted off-topic. Return your structured verdict.\n\n${directive}`,
      temperature: 0.2,
    });

    return Response.json(object);
  } catch (error) {
    console.error("Verdict generation failed:", error);
    return Response.json(
      { error: "Failed to generate verdict" },
      { status: 502 }
    );
  }
}

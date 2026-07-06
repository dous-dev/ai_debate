import { z } from "zod";

/**
 * Runtime validation layer.
 *
 * These Zod schemas serve two purposes:
 *  1. Validate untrusted request bodies at the API boundary (security).
 *  2. Constrain the Judge's structured output via `generateObject` so the
 *     verdict is guaranteed to match the `Verdict` TypeScript interface.
 */

/** Structured verdict emitted by the Judge. `.describe()` guides the model. */
export const verdictSchema = z.object({
  summary: z
    .string()
    .describe("A concise, neutral 2-3 sentence summary of the entire debate."),
  winning_side: z
    .enum(["Agent 1", "Agent 2", "Tie"])
    .describe("The side that argued most convincingly, or a Tie."),
  probability_score: z
    .number()
    .min(0)
    .max(100)
    .describe(
      "Confidence percentage (0-100) that the declared winning_side genuinely prevailed."
    ),
  justification: z
    .string()
    .describe(
      "Objective reasoning that cites the strongest arguments from the transcript."
    ),
});

/** A single transcript message, validated at the API boundary. */
export const messageSchema = z.object({
  id: z.string().max(64),
  role: z.enum(["system", "user", "assistant"]),
  content: z.string().max(4_000),
  agentType: z.enum(["agent1", "agent2", "judge"]),
  round: z.number().int().positive().max(2).optional(),
});

/** Body accepted by the streaming `/api/debate` endpoint. */
export const debateTurnRequestSchema = z.object({
  topic: z.string().min(1).max(300),
  step: z.enum([
    "round1-agent1",
    "round1-agent2",
    "round2-agent1",
    "round2-agent2",
  ]),
  history: z.array(messageSchema).max(8),
});

/** Body accepted by the non-streaming `/api/verdict` endpoint. */
export const verdictRequestSchema = z.object({
  topic: z.string().min(1).max(300),
  transcript: z.array(messageSchema).min(1).max(8),
});

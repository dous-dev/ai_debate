/**
 * Core domain types for the AI Debate Simulator.
 *
 * These types define the contract shared between the server-side orchestration
 * logic (Route Handlers) and the client-side UI. Keeping them centralized
 * guarantees a single source of truth for the debate state machine.
 */

/**
 * Identifies which participant produced a given message.
 * - `agent1` : Proponent (tech-optimist)
 * - `agent2` : Sceptic (analytical, data-driven)
 * - `judge`  : Impartial arbiter (runs once, structured output)
 */
export type AgentType = "agent1" | "agent2" | "judge";

/**
 * The chat/message role, aligned with the LLM message convention.
 * We deliberately keep this separate from `AgentType` because multiple
 * agents map to the `assistant` role at the transport layer.
 */
export type MessageRole = "system" | "user" | "assistant";

/**
 * A single unit of the debate transcript.
 * The `id` is a stable client key; `agentType` drives UI styling and
 * server-side context construction.
 */
export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  agentType: AgentType;
  /** Debate round this message belongs to (1 or 2). Absent for the verdict. */
  round?: number;
}

/**
 * Enumerates every turn in the fixed debate choreography.
 * The orchestration layer iterates over this sequence deterministically.
 */
export type DebateStep =
  | "round1-agent1"
  | "round1-agent2"
  | "round2-agent1"
  | "round2-agent2"
  | "verdict";

/**
 * Structured output returned by the Judge. This shape is enforced at runtime
 * with a Zod schema (see `src/lib/schema.ts`) and consumed by the Verdict card.
 */
export interface Verdict {
  summary: string;
  winning_side: "Agent 1" | "Agent 2" | "Tie";
  /** Confidence in the winning side, expressed as a percentage (0-100). */
  probability_score: number;
  justification: string;
}

/** Request payload sent from the client to a streaming debate turn. */
export interface DebateTurnRequest {
  topic: string;
  step: Exclude<DebateStep, "verdict">;
  /** Prior transcript needed to ground this specific turn (token-optimized). */
  history: Message[];
}

/** Request payload sent from the client to the (non-streaming) verdict endpoint. */
export interface VerdictRequest {
  topic: string;
  transcript: Message[];
}

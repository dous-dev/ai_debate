import "server-only";
import { MODELS } from "./models";
import {
  buildArgumentFramework,
  turnStructureReminder,
} from "./argumentation";
import {
  AGENT1_SYSTEM_PROMPT,
  AGENT2_SYSTEM_PROMPT,
} from "./prompts";
import type { AgentType, DebateTurnRequest, Message } from "./types";

/**
 * Debate orchestration helpers.
 *
 * This module is the "brain" that turns an abstract debate step into a concrete
 * LLM call: which model to use, which system prompt to apply, and which
 * token-optimized context to inject. Routes stay thin by delegating here.
 */

/** Human-readable label for an agent, used when rendering context to the model. */
export function agentLabel(agentType: AgentType): string {
  switch (agentType) {
    case "agent1":
      return "Proponent";
    case "agent2":
      return "Sceptic";
    case "judge":
      return "Judge";
  }
}

/**
 * Renders a transcript slice into a compact, model-friendly string.
 * Only the messages the caller passes in are included — this is where the
 * token savings happen (we never resend the whole history unnecessarily).
 */
export function formatTranscript(messages: Message[]): string {
  return messages
    .filter((m) => m.agentType !== "judge")
    .map((m) => `${agentLabel(m.agentType)}: ${m.content.trim()}`)
    .join("\n\n");
}

/** Supported debate languages. Extend as needed. */
export type DebateLanguage = "pl" | "en";

/**
 * Lightweight language detection for the topic.
 *
 * Weaker/cheaper models (e.g. llama-3-8b) sometimes default to English despite
 * a Polish topic. Detecting the language server-side lets us inject a strong,
 * same-language directive that reliably forces the whole debate into one
 * language. Polish diacritics are a near-certain signal; a small stop-word list
 * covers diacritic-free Polish input.
 */
export function detectLanguage(text: string): DebateLanguage {
  const t = text.toLowerCase();
  if (/[ąćęłńóśźż]/.test(t)) return "pl";

  const padded = ` ${t.replace(/[^\p{L}\s]/gu, " ")} `;
  const polishStopWords = [
    " jest ",
    " czy ",
    " nie ",
    " sie ",
    " oraz ",
    " niz ",
    " bardziej ",
    " lepsza ",
    " lepszy ",
    " lepsze ",
    " praca ",
    " pracy ",
    " dla ",
    " jako ",
    " sa ",
    " powinien ",
    " powinna ",
    " ludzi ",
    " swiat ",
  ];
  if (polishStopWords.some((w) => padded.includes(w))) return "pl";

  return "en";
}

/** Strong, same-language directive appended to each debating turn's prompt. */
function turnLanguageDirective(lang: DebateLanguage): string {
  return lang === "pl"
    ? "WAŻNE: Napisz CAŁĄ odpowiedź wyłącznie po polsku — poprawną gramatycznie, naturalnym językiem, w pierwszej osobie. Zakończ pełnym zdaniem (nie urywaj w połowie słowa)."
    : "IMPORTANT: Write your ENTIRE response in English, in first person. End with a complete sentence.";
}

/** Same-language directive for the Judge's structured text fields. */
export function judgeLanguageDirective(lang: DebateLanguage): string {
  return lang === "pl"
    ? 'WAŻNE: Pola "summary" oraz "justification" napisz wyłącznie po polsku. Pole "winning_side" pozostaw dokładnie jako "Agent 1", "Agent 2" lub "Tie". Kara za ogólniki i powtórzenia — nagroda za konkretne mechanizmy i odpowiedź na dokładne pytanie.'
    : 'IMPORTANT: Write the "summary" and "justification" fields in English. Penalize agents who reframed the topic instead of answering it directly.';
}

/**
 * Anchors every turn: exact question + universal argument framework.
 */
function topicAnchor(topic: string, lang: DebateLanguage): string {
  return buildArgumentFramework(topic, lang);
}

/** Concrete instructions for a single resolved turn. */
export interface ResolvedTurn {
  model: string;
  system: string;
  prompt: string;
}

/**
 * Maps a debate step to the exact model, persona, and user prompt.
 * The choreography is fixed and deterministic (see DEBATE FLOW in the README).
 */
export function resolveTurn(req: DebateTurnRequest): ResolvedTurn {
  const topic = req.topic.trim();
  const context = formatTranscript(req.history);
  const lang = detectLanguage(topic);
  const directive = turnLanguageDirective(lang);
  const anchor = topicAnchor(topic, lang);
  const structure = turnStructureReminder(req.step, lang);

  switch (req.step) {
    case "round1-agent1":
      return {
        model: MODELS.agent1,
        system: AGENT1_SYSTEM_PROMPT,
        prompt: `${anchor}\n\n${structure}\n\nDeliver your opening argument strongly IN FAVOR of the question above.\n\n${directive}`,
      };

    case "round1-agent2":
      return {
        model: MODELS.agent2,
        system: AGENT2_SYSTEM_PROMPT,
        prompt: `${anchor}\n\n${structure}\n\nDebate so far:\n${context}\n\nDeliver your opening argument AGAINST the question above, directly rebutting the Proponent.\n\n${directive}`,
      };

    case "round2-agent1":
      return {
        model: MODELS.agent1,
        system: AGENT1_SYSTEM_PROMPT,
        prompt: `${anchor}\n\n${structure}\n\nDebate so far:\n${context}\n\nYou ARE The Proponent. In first person, rebut the Sceptic's strongest points and reinforce why the answer is YES.\n\n${directive}`,
      };

    case "round2-agent2":
      return {
        model: MODELS.agent2,
        system: AGENT2_SYSTEM_PROMPT,
        prompt: `${anchor}\n\n${structure}\n\nDebate so far:\n${context}\n\nYou ARE The Sceptic. In first person, counter the Proponent's latest rebuttal and close with why the answer is NO. Never write as a neutral judge.\n\n${directive}`,
      };
  }
}

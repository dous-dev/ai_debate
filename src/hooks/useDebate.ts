"use client";

import { useCallback, useRef, useState } from "react";
import { verdictSchema } from "@/lib/schema";
import type { AgentType, Message, Verdict } from "@/lib/types";

/** High-level lifecycle of a debate session. */
export type DebateStatus = "idle" | "debating" | "judging" | "done" | "error";

/**
 * The fixed debate choreography: two rounds, agents alternating.
 * The client walks this sequence, streaming each turn before starting the next.
 */
const TURN_SEQUENCE = [
  { step: "round1-agent1", agentType: "agent1", round: 1 },
  { step: "round1-agent2", agentType: "agent2", round: 1 },
  { step: "round2-agent1", agentType: "agent1", round: 2 },
  { step: "round2-agent2", agentType: "agent2", round: 2 },
] as const;

/**
 * Reveal speed of the typewriter effect, in characters per second. Tuned to a
 * comfortable "medium reading pace" so words appear progressively instead of
 * dumping the whole model response at once.
 */
const REVEAL_CHARS_PER_SECOND = 45;

/**
 * `useDebate` encapsulates the entire client-side state machine:
 * sequential streaming of the four debate turns (revealed at reading pace via a
 * typewriter buffer), followed by a single non-streaming verdict request.
 */
export function useDebate() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [topic, setTopic] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [status, setStatus] = useState<DebateStatus>("idle");
  const [activeAgent, setActiveAgent] = useState<AgentType | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Monotonic run id: lets in-flight loops detect that a reset/new debate has
  // superseded them and bail out cleanly.
  const runIdRef = useRef(0);

  const reset = useCallback(() => {
    runIdRef.current += 1;
    setMessages([]);
    setTopic(null);
    setVerdict(null);
    setStatus("idle");
    setActiveAgent(null);
    setError(null);
  }, []);

  /**
   * Streams a single turn and reveals it with a typewriter effect. The network
   * reader fills a `target` buffer as fast as tokens arrive, while an animation
   * loop advances the visible slice at REVEAL_CHARS_PER_SECOND. Resolves with
   * the full text once the stream ends and the reveal has caught up.
   */
  const streamTurn = useCallback(
    async (
      id: string,
      body: object,
      runId: number
    ): Promise<string> => {
      const res = await fetch("/api/debate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok || !res.body) {
        throw new Error(`Debate turn failed (${res.status}).`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let target = "";
      let finished = false;

      const readerPromise = (async () => {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          target += decoder.decode(value, { stream: true });
        }
        finished = true;
      })();

      await new Promise<void>((resolve) => {
        let shown = 0;
        let last = performance.now();

        const tick = (now: number) => {
          if (runIdRef.current !== runId) {
            resolve();
            return;
          }

          const dt = (now - last) / 1000;
          last = now;

          if (shown < target.length) {
            const step = Math.max(1, Math.ceil(dt * REVEAL_CHARS_PER_SECOND));
            shown = Math.min(target.length, shown + step);
            const slice = target.slice(0, shown);
            setMessages((prev) =>
              prev.map((m) => (m.id === id ? { ...m, content: slice } : m))
            );
          }

          if (finished && shown >= target.length) {
            resolve();
            return;
          }

          requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      });

      await readerPromise;
      return target;
    },
    []
  );

  const start = useCallback(
    async (rawTopic: string) => {
      const topic = rawTopic.trim();
      if (!topic) return;

      const runId = ++runIdRef.current;
      setMessages([]);
      setTopic(topic);
      setVerdict(null);
      setError(null);
      setStatus("debating");

      // Local accumulator. We resend the growing transcript each turn; the
      // server renders only what it needs, keeping token usage minimal.
      let history: Message[] = [];

      try {
        for (const turn of TURN_SEQUENCE) {
          if (runIdRef.current !== runId) return;
          setActiveAgent(turn.agentType);

          const id =
            typeof crypto !== "undefined" && "randomUUID" in crypto
              ? crypto.randomUUID()
              : `${turn.step}-${Date.now()}`;

          const placeholder: Message = {
            id,
            role: "assistant",
            content: "",
            agentType: turn.agentType,
            round: turn.round,
          };
          setMessages((prev) => [...prev, placeholder]);

          const content = await streamTurn(
            id,
            { topic, step: turn.step, history },
            runId
          );

          if (runIdRef.current !== runId) return;
          history = [...history, { ...placeholder, content }];
        }

        // Verdict phase — powerful model, structured JSON, no streaming.
        setActiveAgent(null);
        setStatus("judging");

        const verdictRes = await fetch("/api/verdict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic, transcript: history }),
        });

        if (!verdictRes.ok) {
          throw new Error(`Verdict generation failed (${verdictRes.status}).`);
        }

        const rawVerdict = await verdictRes.json();
        const parsedVerdict = verdictSchema.parse(rawVerdict) as Verdict;
        if (runIdRef.current !== runId) return;

        setVerdict(parsedVerdict);
        setStatus("done");
      } catch (err) {
        if (runIdRef.current !== runId) return;
        setError(err instanceof Error ? err.message : "Something went wrong.");
        setActiveAgent(null);
        setStatus("error");
      }
    },
    [streamTurn]
  );

  return { messages, topic, verdict, status, activeAgent, error, start, reset };
}

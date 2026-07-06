"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, Loader2, MessageSquareQuote, RotateCcw } from "lucide-react";
import { useDebate } from "@/hooks/useDebate";
import { UI } from "@/lib/strings";
import { DebateProgress } from "./DebateProgress";
import { HeroSection } from "./HeroSection";
import { MessageBubble } from "./MessageBubble";
import { VerdictCard } from "./VerdictCard";
import { TopicForm } from "./TopicForm";

export function DebateArena() {
  const { messages, topic, verdict, status, activeAgent, error, start, reset } =
    useDebate();

  const feedRef = useRef<HTMLDivElement>(null);
  const isRunning = status === "debating" || status === "judging";
  const hasStarted = status !== "idle";

  useEffect(() => {
    feedRef.current?.scrollTo({
      top: feedRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, verdict, status]);

  const statusText = (() => {
    if (status === "judging") return UI.status.judging;
    if (status === "debating") return UI.status.debating;
    if (status === "done") return UI.status.done;
    if (status === "error") return UI.status.error;
    return UI.status.working;
  })();

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-6 py-20 sm:px-8">
      <HeroSection />

      <div className="mt-16 flex-1">
        {!hasStarted && <TopicForm disabled={isRunning} onStart={start} />}

        {hasStarted && (
          <div className="flex flex-col gap-6">
            {topic && (
              <div className="glass animate-fade-up flex gap-4 rounded-none p-6">
                <MessageSquareQuote className="mt-1 h-5 w-5 shrink-0 text-teal-400" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.25em] text-neutral-500">
                    {UI.activeTopic}
                  </p>
                  <p className="mt-3 text-base leading-relaxed text-neutral-100">
                    {topic}
                  </p>
                </div>
              </div>
            )}

            <DebateProgress
              status={status}
              activeAgent={activeAgent}
              messageCount={messages.length}
              hasVerdict={!!verdict}
            />

            <div className="glass flex items-center justify-between rounded-none px-6 py-5">
              <div className="flex items-center gap-3 text-sm uppercase tracking-wider text-neutral-400">
                {isRunning && (
                  <Loader2 className="h-4 w-4 animate-spin text-teal-400" />
                )}
                <span>{statusText}</span>
              </div>
              <button
                type="button"
                onClick={reset}
                disabled={isRunning}
                className="flex items-center gap-2 rounded-none border border-white/20 bg-transparent px-4 py-2 text-xs font-medium uppercase tracking-wider text-neutral-300 transition hover:border-white/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw className="h-4 w-4" />
                {UI.newDebate}
              </button>
            </div>

            <div
              ref={feedRef}
              className="thin-scroll flex max-h-[55vh] flex-col gap-8 overflow-y-auto pr-2"
            >
              {messages.map((message, index) => {
                const isLast = index === messages.length - 1;
                const isStreaming =
                  status === "debating" &&
                  isLast &&
                  message.agentType === activeAgent;
                return (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    isStreaming={isStreaming}
                  />
                );
              })}

              {verdict && <VerdictCard verdict={verdict} />}
            </div>

            {error && (
              <div className="animate-fade-up flex items-start gap-4 rounded-none border border-red-500/50 bg-red-500/10 px-6 py-5 text-sm text-red-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold uppercase tracking-wider">
                    {UI.errorTitle}
                  </p>
                  <p className="mt-2 text-red-300/90">{error}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <footer className="animate-fade-in mt-24 pt-10 text-center text-xs text-zinc-600">
        {UI.footer}
      </footer>
    </div>
  );
}

import type { DebateStatus } from "@/hooks/useDebate";
import type { AgentType } from "@/lib/types";
import { UI } from "@/lib/strings";

interface DebateProgressProps {
  status: DebateStatus;
  activeAgent: AgentType | null;
  messageCount: number;
  hasVerdict: boolean;
}

const STEPS = [
  { key: "r1a1", label: UI.progress.round1Proponent },
  { key: "r1a2", label: UI.progress.round1Sceptic },
  { key: "r2a1", label: UI.progress.round2Proponent },
  { key: "r2a2", label: UI.progress.round2Sceptic },
  { key: "verdict", label: UI.progress.verdict },
] as const;

function stepIndex(
  status: DebateStatus,
  messageCount: number,
  hasVerdict: boolean
): number {
  if (hasVerdict || status === "done") return 4;
  if (status === "judging") return 4;
  return Math.min(messageCount, 4);
}

export function DebateProgress({
  status,
  activeAgent,
  messageCount,
  hasVerdict,
}: DebateProgressProps) {
  const current = stepIndex(status, messageCount, hasVerdict);
  const isRunning = status === "debating" || status === "judging";

  return (
    <div className="glass animate-fade-up rounded-none p-6">
      <p className="mb-5 text-xs font-medium uppercase tracking-[0.25em] text-neutral-500">
        {UI.progress.title}
      </p>
      <div className="flex flex-wrap gap-2">
        {STEPS.map((step, i) => {
          const done = i < current || (i === 4 && hasVerdict);
          const active =
            isRunning &&
            ((i === messageCount && status === "debating") ||
              (i === 4 && status === "judging"));
          return (
            <span
              key={step.key}
              className={`rounded-none border px-4 py-2 text-xs font-medium uppercase tracking-wider transition ${
                done
                  ? "border-teal-500/50 bg-teal-500/10 text-teal-300"
                  : active
                  ? "border-violet-500/50 bg-violet-500/10 text-violet-300 animate-pulse"
                  : "border-white/15 bg-transparent text-neutral-500"
              }`}
            >
              {step.label}
            </span>
          );
        })}
      </div>
      {isRunning && activeAgent && status === "debating" && (
        <p className="mt-5 text-xs uppercase tracking-wider text-neutral-500">
          Aktywny agent:{" "}
          <span className="text-neutral-200">
            {activeAgent === "agent1" ? "Proponent" : "Sceptyk"}
          </span>
        </p>
      )}
    </div>
  );
}

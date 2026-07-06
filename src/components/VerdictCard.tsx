import { Gavel, Minus, Trophy } from "lucide-react";
import { AGENT_UI } from "@/lib/ui";
import { UI } from "@/lib/strings";
import type { Verdict } from "@/lib/types";

interface VerdictCardProps {
  verdict: Verdict;
}

function winnerMeta(side: Verdict["winning_side"]) {
  switch (side) {
    case "Agent 1":
      return {
        label: AGENT_UI.agent1.name,
        accent: AGENT_UI.agent1.accentText,
        bar: AGENT_UI.agent1.accentBg,
        isTie: false,
      };
    case "Agent 2":
      return {
        label: AGENT_UI.agent2.name,
        accent: AGENT_UI.agent2.accentText,
        bar: AGENT_UI.agent2.accentBg,
        isTie: false,
      };
    case "Tie":
      return {
        label: UI.verdict.tie,
        accent: "text-neutral-300",
        bar: "bg-neutral-400",
        isTie: true,
      };
  }
}

export function VerdictCard({ verdict }: VerdictCardProps) {
  const meta = winnerMeta(verdict.winning_side);
  const score = Math.max(0, Math.min(100, Math.round(verdict.probability_score)));

  return (
    <section className="animate-fade-up w-full rounded-none border border-amber-500/40 bg-black/40 p-8">
      <header className="mb-8 flex items-center gap-4 border-b border-white/10 pb-6">
        <span className="flex h-11 w-11 items-center justify-center rounded-none border border-amber-500/40 bg-amber-500/10">
          <Gavel className="h-5 w-5 text-amber-300" />
        </span>
        <div>
          <h2 className="text-lg font-bold uppercase tracking-wider text-amber-200">
            {UI.verdict.title}
          </h2>
          <p className="mt-1 text-xs uppercase tracking-widest text-neutral-500">
            {UI.verdict.subtitle}
          </p>
        </div>
      </header>

      <div className="mb-8 flex flex-col gap-5 rounded-none border border-white/15 bg-black/30 p-6">
        <div className="flex items-center gap-3">
          {meta.isTie ? (
            <Minus className="h-5 w-5 text-neutral-400" />
          ) : (
            <Trophy className="h-5 w-5 text-amber-300" />
          )}
          <span className="text-xs uppercase tracking-widest text-neutral-500">
            {meta.isTie ? UI.verdict.result : UI.verdict.winner}
          </span>
          <span className={`ml-auto text-lg font-bold uppercase tracking-wide ${meta.accent}`}>
            {meta.label}
          </span>
        </div>

        <div>
          <div className="mb-2 flex justify-between text-xs uppercase tracking-wider text-neutral-500">
            <span>{UI.verdict.confidence}</span>
            <span className="font-mono text-neutral-300">{score}%</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-none border border-white/10 bg-black/50">
            <div
              className={`h-full rounded-none ${meta.bar} transition-all duration-700`}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-6 text-sm leading-relaxed">
        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-neutral-400">
            {UI.verdict.summary}
          </h3>
          <p className="text-neutral-200">{verdict.summary}</p>
        </div>
        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-neutral-400">
            {UI.verdict.justification}
          </h3>
          <p className="text-neutral-200">{verdict.justification}</p>
        </div>
      </div>
    </section>
  );
}

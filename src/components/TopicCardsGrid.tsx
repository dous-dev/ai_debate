import { ArrowUpRight } from "lucide-react";
import { SUGGESTED_TOPICS } from "@/lib/ui";
import { UI } from "@/lib/strings";

interface TopicCardsGridProps {
  disabled: boolean;
  onSelect: (topic: string) => void;
}

export function TopicCardsGrid({ disabled, onSelect }: TopicCardsGridProps) {
  return (
    <section
      className="animate-fade-up mx-auto w-full max-w-2xl"
      style={{ animationDelay: "200ms" }}
      aria-label={UI.tryTopics}
    >
      <div className="mb-8 flex flex-col items-center gap-2">
        <p className="text-label">{UI.tryTopics}</p>
        <div className="h-px w-12 bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {SUGGESTED_TOPICS.map((topic, index) => {
          const { Icon } = topic;
          return (
            <button
              key={topic.text}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(topic.text)}
              style={{ animationDelay: `${260 + index * 80}ms` }}
              className="group animate-fade-up flex w-full cursor-pointer items-start gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-left backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.06] hover:shadow-2xl hover:shadow-indigo-500/10 disabled:pointer-events-none disabled:opacity-40 sm:rounded-3xl"
            >
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/5 transition-transform duration-300 ease-out group-hover:scale-110 ${topic.iconBg}`}
              >
                <Icon className={`h-5 w-5 ${topic.iconColor}`} />
              </span>

              <span className="min-w-0 flex-1 pt-0.5">
                <span className="block text-[0.9375rem] font-medium leading-relaxed text-zinc-300 transition-colors duration-300 ease-out group-hover:text-zinc-100">
                  {topic.text}
                </span>
              </span>

              <ArrowUpRight
                className="mt-1 h-4 w-4 shrink-0 -translate-x-1 text-zinc-500 opacity-0 transition-all duration-300 ease-out group-hover:translate-x-0 group-hover:text-indigo-400 group-hover:opacity-100"
                strokeWidth={2}
                aria-hidden
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}

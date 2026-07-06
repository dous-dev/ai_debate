import { AGENT_UI } from "@/lib/ui";
import { UI } from "@/lib/strings";
import type { Message } from "@/lib/types";

interface MessageBubbleProps {
  message: Message;
  isStreaming: boolean;
}

export function MessageBubble({ message, isStreaming }: MessageBubbleProps) {
  const ui = AGENT_UI[message.agentType];
  const { Icon } = ui;
  const alignEnd = ui.align === "end";

  return (
    <div
      className={`animate-fade-up flex w-full flex-col gap-3 ${
        alignEnd ? "items-end" : "items-start"
      }`}
    >
      <div
        className={`flex flex-wrap items-center gap-3 text-sm ${
          alignEnd ? "flex-row-reverse" : "flex-row"
        }`}
      >
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-none border ${ui.border} ${ui.accentBg}/10`}
        >
          <Icon className={`h-4 w-4 ${ui.accentText}`} />
        </span>
        <span className={`font-semibold uppercase tracking-wide ${ui.accentText}`}>
          {ui.name}
        </span>
        <span className="text-neutral-500">/ {ui.tagline}</span>
        {message.round ? (
          <span className="rounded-none border border-white/15 bg-white/[0.03] px-3 py-1 text-xs uppercase tracking-wider text-neutral-400">
            {UI.round(message.round)}
          </span>
        ) : null}
      </div>

      <div
        className={`max-w-[90%] rounded-none border px-6 py-6 text-[15px] leading-relaxed text-neutral-100 ${ui.bubble}`}
      >
        <p className="whitespace-pre-wrap">
          {message.content}
          {isStreaming && (
            <span className="ml-0.5 inline-block h-4 w-[3px] translate-y-0.5 animate-blink bg-neutral-200" />
          )}
        </p>
        {isStreaming && message.content.length === 0 && (
          <span className="text-sm uppercase tracking-wider text-neutral-500">
            {UI.thinking}
          </span>
        )}
      </div>
    </div>
  );
}

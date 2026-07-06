"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { UI } from "@/lib/strings";
import { TopicCardsGrid } from "./TopicCardsGrid";

interface TopicFormProps {
  disabled: boolean;
  onStart: (topic: string) => void;
}

export function TopicForm({ disabled, onStart }: TopicFormProps) {
  const [value, setValue] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disabled && value.trim()) onStart(value);
  };

  return (
    <div className="flex flex-col gap-16">
      <form
        onSubmit={submit}
        className="animate-fade-up mx-auto w-full max-w-2xl"
        style={{ animationDelay: "100ms" }}
      >
        <div className="group rounded-2xl bg-white/5 p-1.5 ring-1 ring-white/10 backdrop-blur-xl transition-all duration-300 focus-within:bg-white/[0.07] focus-within:ring-white/20 focus-within:shadow-[0_0_32px_-8px_rgba(99,102,241,0.35)] sm:rounded-full">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
            <input
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              disabled={disabled}
              maxLength={300}
              placeholder={UI.topicPlaceholder}
              className="flex-1 border-0 bg-transparent px-5 py-3.5 text-[0.9375rem] text-zinc-50 outline-none transition-all duration-300 placeholder:text-zinc-500 focus:ring-0 disabled:cursor-not-allowed disabled:opacity-45 sm:min-w-0"
              aria-label={UI.topicPlaceholder}
            />
            <button
              type="submit"
              disabled={disabled || !value.trim()}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 bg-gradient-to-r from-indigo-500 to-purple-500 px-7 py-3.5 text-[0.9375rem] font-semibold text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12),0_2px_8px_-2px_rgba(99,102,241,0.4)] transition-all duration-300 hover:-translate-y-px hover:from-indigo-400 hover:to-purple-400 hover:shadow-[0_0_20px_rgba(139,92,246,0.4),0_4px_16px_-2px_rgba(99,102,241,0.5)] hover:[&_svg]:translate-x-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:grayscale-[0.25] sm:rounded-full sm:px-8"
            >
              <span>{UI.startDebate}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300"
                strokeWidth={2.5}
              />
            </button>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-zinc-400">
          Naciśnij Enter lub kliknij przycisk · max 300 znaków
        </p>
      </form>

      <TopicCardsGrid
        disabled={disabled}
        onSelect={(topic) => setValue(topic)}
      />
    </div>
  );
}

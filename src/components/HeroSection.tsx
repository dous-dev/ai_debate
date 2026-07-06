import { Logo } from "./Logo";
import { UI } from "@/lib/strings";

/**
 * Premium hero — title, subtitle, ambient badge.
 * Step 2 of the UI refactor (Vercel / Linear aesthetic).
 */
export function HeroSection() {
  return (
    <header className="animate-fade-in relative flex flex-col items-center gap-8 text-center">
      {/* Soft glow behind logo */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 h-32 w-64 -translate-x-1/2 rounded-full opacity-40 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse, rgba(99,102,241,0.35) 0%, transparent 70%)",
        }}
        aria-hidden
      />

      <div className="relative flex flex-col items-center gap-5">
        <div className="flex items-center gap-3">
          <Logo className="h-11 w-11 drop-shadow-[0_0_24px_rgba(129,140,248,0.35)]" />
          <span className="text-label rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
            3 agenci · 2 rundy · 1 werdykt
          </span>
        </div>

        <h1 className="text-display text-gradient max-w-2xl text-4xl sm:text-5xl">
          {UI.appTitle}
        </h1>

        <p className="text-body max-w-xl text-base sm:text-[1.0625rem]">
          {UI.appSubtitle}
        </p>
      </div>
    </header>
  );
}

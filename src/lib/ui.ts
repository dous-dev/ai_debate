import {
  Atom,
  Cpu,
  Gavel,
  GraduationCap,
  Search,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { AgentType } from "./types";

export interface AgentUI {
  name: string;
  tagline: string;
  Icon: LucideIcon;
  bubble: string;
  align: "start" | "end";
  accentText: string;
  accentBg: string;
  border: string;
}

export const AGENT_UI: Record<AgentType, AgentUI> = {
  agent1: {
    name: "Proponent",
    tagline: "Optymista",
    Icon: Sparkles,
    bubble: "border-teal-500/30 bg-teal-500/[0.04]",
    align: "start",
    accentText: "text-teal-300",
    accentBg: "bg-teal-500",
    border: "border-teal-500/40",
  },
  agent2: {
    name: "Sceptyk",
    tagline: "Analityk",
    Icon: Search,
    bubble: "border-rose-500/30 bg-rose-500/[0.04]",
    align: "end",
    accentText: "text-rose-300",
    accentBg: "bg-rose-500",
    border: "border-rose-500/40",
  },
  judge: {
    name: "Sędzia",
    tagline: "Arbiter",
    Icon: Gavel,
    bubble: "border-amber-500/30 bg-amber-500/[0.04]",
    align: "start",
    accentText: "text-amber-300",
    accentBg: "bg-amber-500",
    border: "border-amber-500/40",
  },
};

export interface SuggestedTopic {
  text: string;
  Icon: LucideIcon;
  iconColor: string;
  iconBg: string;
}

export const SUGGESTED_TOPICS: SuggestedTopic[] = [
  {
    text: "Czy warto studiować w Polsce w 2026 roku?",
    Icon: GraduationCap,
    iconColor: "text-indigo-300",
    iconBg: "bg-indigo-500/10",
  },
  {
    text: "Praca zdalna jest bardziej produktywna niż praca w biurze.",
    Icon: Cpu,
    iconColor: "text-violet-300",
    iconBg: "bg-violet-500/10",
  },
  {
    text: "Media społecznościowe wyrządzają więcej szkody niż pożytku.",
    Icon: Smartphone,
    iconColor: "text-fuchsia-300",
    iconBg: "bg-fuchsia-500/10",
  },
  {
    text: "Energia jądrowa jest kluczem do zrównoważonej przyszłości.",
    Icon: Atom,
    iconColor: "text-sky-300",
    iconBg: "bg-sky-500/10",
  },
];

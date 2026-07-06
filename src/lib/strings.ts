/** Centralized Polish UI copy for the debate interface. */
export const UI = {
  appTitle: "Symulator Debaty AI",
  appSubtitle:
    "Trzy agenci AI, jeden temat. Proponent i Sceptyk debatują przez dwie rundy, a Sędzia wydaje ustrukturyzowany werdykt.",
  footer: "Stworzone przez ludzi, napędzane przez AI.",

  topicPlaceholder:
    "Wpisz temat debaty, np. „Czy warto studiować w Polsce w 2026 roku?”",
  startDebate: "Rozpocznij debatę",
  tryTopics: "Wypróbuj temat",
  activeTopic: "Temat debaty",

  newDebate: "Nowa debata",
  status: {
    debating: "Debate trwa — generowanie odpowiedzi…",
    judging: "Sędzia analizuje transkrypt…",
    done: "Debata zakończona.",
    error: "Debata przerwana.",
    working: "Przetwarzanie…",
  },

  round: (n: number) => `Runda ${n}`,
  thinking: "Myślę…",

  progress: {
    title: "Przebieg debaty",
    round1Proponent: "R1 · Proponent",
    round1Sceptic: "R1 · Sceptyk",
    round2Proponent: "R2 · Proponent",
    round2Sceptic: "R2 · Sceptyk",
    verdict: "Werdykt",
  },

  errorTitle: "Coś poszło nie tak",

  verdict: {
    title: "Werdykt",
    subtitle: "Bezstronny arbiter · GPT-4o",
    winner: "Zwycięzca",
    result: "Wynik",
    tie: "Remis",
    confidence: "Pewność",
    summary: "Podsumowanie",
    justification: "Uzasadnienie",
  },
} as const;

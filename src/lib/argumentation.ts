/**
 * Universal argumentation helpers.
 *
 * Works for ANY debate topic — not hardcoded per subject. Classifies the
 * question type and injects a debate framework so agents argue with mechanisms,
 * trade-offs, and alternatives instead of generic slogans.
 */

export type DebateLanguage = "pl" | "en";

export type QuestionType =
  | "worth_it" // "Czy warto…?", "Should I…?"
  | "comparative" // "X is better than Y"
  | "predictive" // "X will happen / replace Y"
  | "policy" // "Should X be banned/legal/required?"
  | "general"; // declarative claim to defend or attack

/** Lightweight question-type classifier — no extra API call. */
export function classifyQuestion(topic: string): QuestionType {
  const t = topic.toLowerCase();

  if (
    /\b(czy warto|warto czy|should i|is it worth|worth it|czy powinien|czy powinna|whether.+worth)\b/.test(
      t
    )
  ) {
    return "worth_it";
  }
  if (
    /\b(bardziej|lepsz|gorsz|niż|niz|vs\.?|versus|better than|worse than|more .+ than)\b/.test(
      t
    )
  ) {
    return "comparative";
  }
  if (
    /\b(będzie|bedzie|zastąpi|zastapi|replace|will |future|przyszło|prognoz|forecast)\b/.test(
      t
    )
  ) {
    return "predictive";
  }
  if (
    /\b(powinno być|powinien być|should be banned|should be legal|zakazać|legaliz|regulac)\b/.test(
      t
    )
  ) {
    return "policy";
  }

  return "general";
}

const TYPE_LABELS: Record<QuestionType, Record<DebateLanguage, string>> = {
  worth_it: {
    pl: "pytanie o opłacalność / sens decyzji (koszt vs korzyść)",
    en: "a cost-benefit / whether-it-makes-sense question",
  },
  comparative: {
    pl: "porównanie dwóch opcji — potrzebne kryteria i dowody",
    en: "a comparison — needs criteria and evidence",
  },
  predictive: {
    pl: "teza o przyszłości — potrzebne trendy, ryzyka, niepewność",
    en: "a future claim — needs trends, risks, uncertainty",
  },
  policy: {
    pl: "teza regulacyjna — kto zyskuje, kto traci, skutki uboczne",
    en: "a policy claim — winners, losers, side effects",
  },
  general: {
    pl: "teza do obrony lub obalenia — potrzebne mechanizmy przyczynowo-skutkowe",
    en: "a claim to defend or refute — needs cause-effect mechanisms",
  },
};

const LENSES: Record<QuestionType, Record<DebateLanguage, string[]>> = {
  worth_it: {
    pl: [
      "Koszt okazji: co tracisz wybierając tę opcję?",
      "Alternatywy: co można zrobić zamiast tego i kiedy są lepsze?",
      "ROI / korzyść realna: kto konkretnie na tym zyskuje w praktyce?",
      "Ryzyka i warunki brzegowe: kiedy odpowiedź brzmi NIE mimo ogólnego TAK?",
    ],
    en: [
      "Opportunity cost: what do you give up?",
      "Alternatives: what else could you do instead?",
      "Real payoff: who benefits in practice?",
      "Edge cases: when does the answer flip?",
    ],
  },
  comparative: {
    pl: [
      "Kryteria: produktywność, koszt, zdrowie, wolność — które mają znaczenie TU?",
      "Dla kogo: dla kogo A wygrywa, dla kogo B?",
      "Dowody: konkretne różnice, nie ogólniki.",
      "Kontekst: warunki, w których wynik się odwraca.",
    ],
    en: [
      "Criteria: productivity, cost, health — which matter here?",
      "For whom: who wins under A vs B?",
      "Evidence: concrete differences, not slogans.",
      "Context: when the result reverses.",
    ],
  },
  predictive: {
    pl: [
      "Trendy i mechanizmy: co napędza zmianę?",
      "Bariery: co może zatrzymać lub spowolnić scenariusz?",
      "Skala i horyzont: kiedy i w jakim zakresie?",
      "Ryzyko: najbardziej prawdopodobne scenariusze alternatywne.",
    ],
    en: [
      "Drivers: what mechanisms cause the change?",
      "Barriers: what could block or slow it?",
      "Scale and timeline: when and how much?",
      "Risk: plausible alternative scenarios.",
    ],
  },
  policy: {
    pl: [
      "Skutki zamierzone vs niezamierzone.",
      "Kto zyskuje, kto traci — konkretne grupy.",
      "Wykonalność i koszt egzekucji regulacji.",
      "Alternatywy regulacyjne (łagodniejsze/droższe opcje).",
    ],
    en: [
      "Intended vs unintended consequences.",
      "Who gains, who loses — specific groups.",
      "Enforcement feasibility and cost.",
      "Regulatory alternatives.",
    ],
  },
  general: {
    pl: [
      "Mechanizm przyczynowo-skutkowy: A prowadzi do B — jak?",
      "Dowody lub logiczne przesłanki (bez wymyślonych statystyk).",
      "Kontrargument: najsilniejsza obawa i odpowiedź na nią.",
      "Warunki brzegowe: kiedy teza nie działa.",
    ],
    en: [
      "Cause-effect mechanism: how does A lead to B?",
      "Evidence or logical premises (no fake stats).",
      "Strongest objection and your reply.",
      "Edge cases: when the claim fails.",
    ],
  },
};

/**
 * Builds a universal per-turn argument framework injected before every agent
 * call. Adapts lenses to question type but never hardcodes a single subject.
 */
export function buildArgumentFramework(
  topic: string,
  lang: DebateLanguage
): string {
  const type = classifyQuestion(topic);
  const label = TYPE_LABELS[type][lang];
  const lenses = LENSES[type][lang].map((l) => `• ${l}`).join("\n");

  if (lang === "pl") {
    return `TYP PYTANIA: ${label}

Zanim odpowiesz, zidentyfikuj DOKŁADNIE o co pytamy w:
"${topic}"

Użyj 2–3 z poniższych soczewek (tylko te trafne do TEGO pytania):
${lenses}

ZASADY JAKOŚCI (każda debata):
• Każdy argument = mechanizm (przyczyna → skutek), nie slogan.
• Podaj koszty, ryzyka lub alternatywy — zawsze gdy mają sens.
• ZAKAZ ogólników: "jakość", "przyszłość", "inwestycja", "piękny kraj", turystyka, puste obietnice bez mechanizmu.
• Nie wymyślaj statystyk. Jeśli nie masz liczb — argumentuj logicznie.
• Nie zmieniaj pytania na węższy podtemat, którego użytkownik nie zadał.`;
  }

  return `QUESTION TYPE: ${label}

Before answering, identify EXACTLY what is being asked in:
"${topic}"

Use 2–3 of these lenses (only those relevant to THIS question):
${lenses}

QUALITY RULES (every debate):
• Each argument = mechanism (cause → effect), not a slogan.
• Name costs, risks, or alternatives when relevant.
• FORBIDDEN filler: vague "quality", "future", "investment", tourism, scenery, empty promises.
• Do not invent statistics.
• Do not narrow the question into a subtopic the user did not ask.`;
}

/** Per-turn structure reminder appended to user prompts. */
export function turnStructureReminder(
  step: string,
  lang: DebateLanguage
): string {
  const isRound2 = step.startsWith("round2");
  if (lang === "pl") {
    return isRound2
      ? "STRUKTURA: (1) odnieś się do najmocniejszego punktu przeciwnika, (2) dodaj NOWY argument z mechanizmem, (3) nie powtarzaj Rundy 1 słowo w słowo."
      : "STRUKTURA: (1) bezpośrednia odpowiedź TAK/NIE na pytanie, (2) dwa konkretne argumenty z mechanizmem przyczynowo-skutkowym.";
  }
  return isRound2
    ? "STRUCTURE: (1) address opponent's strongest point, (2) add a NEW mechanism-based argument, (3) do not repeat Round 1 verbatim."
    : "STRUCTURE: (1) direct YES/NO on the question, (2) two concrete cause-effect arguments.";
}

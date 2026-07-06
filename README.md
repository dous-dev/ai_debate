# Symulator Debaty AI

Interaktywna aplikacja webowa, w której trzy agenty AI prowadzą ustrukturyzowaną debatę na wybrany temat — a potężny model-sędzia wydaje werdykt ze strukturyzowanym uzasadnieniem.

> Projekt portfolio demonstrujący orkiestrację wielu agentów LLM, streaming odpowiedzi, walidację typów (Zod) oraz bezpieczną architekturę server-only w Next.js 15.

---

## Podgląd

```
Użytkownik wpisuje temat
        │
        ▼
┌───────────────────────────────────────────┐
│  Runda 1: Proponent → Sceptyk             │
│  Runda 2: Proponent → Sceptyk  (rebuttal) │
└───────────────────────────────────────────┘
        │  streaming (4 wywołania API)
        ▼
┌───────────────────────────────────────────┐
│  Sędzia: generateObject → JSON werdykt    │
└───────────────────────────────────────────┘
```

---

## Funkcje

- **Multi-agent debate** — Proponent (ZA) i Sceptyk (PRZECIW) w dwóch rundach rebuttal
- **Streaming w czasie rzeczywistym** — odpowiedzi pojawiają się z efektem typewriter (~45 znaków/s)
- **Strukturyzowany werdykt** — sędzia zwraca JSON (podsumowanie, zwycięzca, pewność %, uzasadnienie)
- **Optymalizacja kosztów** — tanie modele na tury debaty, drogi model tylko raz na końcu
- **Wielojęzyczność** — automatyczne dopasowanie języka do tematu (PL/EN)
- **Premium UI** — glassmorphism, Geist Sans, responsywny layout

---

## Stack technologiczny

| Warstwa | Technologia |
|---------|-------------|
| Framework | [Next.js 15](https://nextjs.org/) (App Router) |
| Język | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| AI SDK | [Vercel AI SDK](https://sdk.vercel.ai/) (`streamText`, `generateObject`) |
| Provider | [OpenRouter](https://openrouter.ai/) (OpenAI-compatible API) |
| Walidacja | Zod |
| Ikony | Lucide React |
| Font | Geist Sans / Geist Mono |

---

## Modele AI

| Agent | Rola | Model | Uzasadnienie |
|-------|------|-------|--------------|
| Agent 1 | Proponent | `anthropic/claude-3-haiku` | Szybki, wielojęzyczny, niski koszt |
| Agent 2 | Sceptyk | `anthropic/claude-3-haiku` | Jak wyżej |
| Sędzia | Arbiter | `openai/gpt-4o` | Jeden raz — jakość rozumowania ma znaczenie |

Konfiguracja w `src/lib/models.ts` — wymiana modeli bez zmiany logiki orkiestracji.

---

## Architektura

```
src/
├── app/
│   ├── api/
│   │   ├── debate/route.ts    # POST — streaming jednej tury
│   │   └── verdict/route.ts   # POST — strukturyzowany werdykt
│   ├── globals.css            # Design system
│   ├── layout.tsx
│   └── page.tsx
├── components/                # UI (Hero, formularz, karty, bańki, werdykt)
├── hooks/
│   └── useDebate.ts           # State machine debaty (klient)
└── lib/
    ├── openrouter.ts          # Klient API (server-only)
    ├── debate.ts              # Orkiestracja promptów
    ├── argumentation.ts       # Framework argumentacji
    ├── prompts.ts             # System prompty agentów
    ├── schema.ts              # Zod — walidacja API + werdykt
    ├── rate-limit.ts          # Rate limiting (in-memory)
    └── types.ts               # Typy domenowe
```

### Przepływ danych

1. **Klient** (`useDebate`) iteruje po stałej sekwencji 4 tur i woła `POST /api/debate` z rosnącą historią.
2. **Serwer** waliduje body (Zod), buduje prompt (`resolveTurn`) i streamuje odpowiedź.
3. Po 4 turach klient woła `POST /api/verdict` z pełnym transkryptem.
4. **Sędzia** zwraca JSON zgodny ze `verdictSchema` — walidowany po stronie serwera i klienta.

---

## Bezpieczeństwo

| Zagadnienie | Rozwiązanie |
|-------------|-------------|
| Klucz API | Tylko na serwerze (`server-only` + Route Handlers) |
| Walidacja wejścia | Zod na granicy API (topic ≤ 300 znaków, historia ≤ 8 msg, content ≤ 4000) |
| Rate limiting | 20 req/min per IP (in-memory; do skalowania: Redis/Upstash) |
| Nagłówki HTTP | `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` |
| Sekrety | `.env.local` w `.gitignore`; szablon w `.env.example` |
| XSS | Brak `dangerouslySetInnerHTML`; React escape domyślnie |

---

## Uruchomienie lokalne

### Wymagania

- Node.js 20+
- Konto [OpenRouter](https://openrouter.ai/) z kluczem API

### Kroki

```bash
# 1. Klonuj repozytorium
git clone <repo-url>
cd ai_debate

# 2. Zainstaluj zależności
npm install

# 3. Skonfiguruj środowisko
cp .env.example .env.local
# Wklej klucz API do OPENROUTER_API_KEY

# 4. Uruchom dev server
npm run dev
```

Aplikacja: [http://localhost:3000](http://localhost:3000)

### Skrypty

| Komenda | Opis |
|---------|------|
| `npm run dev` | Serwer deweloperski |
| `npm run build` | Build produkcyjny |
| `npm run start` | Serwer produkcyjny |
| `npm run type-check` | Sprawdzenie typów TypeScript |
| `npm run lint` | ESLint (Next.js) |

---

## Deploy (Vercel)

1. Push do GitHuba
2. Import projektu na [vercel.com](https://vercel.com)
3. Dodaj zmienną środowiskową `OPENROUTER_API_KEY`
4. Opcjonalnie: `OPENROUTER_SITE_URL` i `OPENROUTER_SITE_NAME` (atrybucja OpenRouter)

---

## Konfiguracja środowiska

```env
OPENROUTER_API_KEY=""          # Wymagane — klucz z openrouter.ai/keys
OPENROUTER_SITE_URL=""         # Opcjonalne — URL aplikacji
OPENROUTER_SITE_NAME=""        # Opcjonalne — nazwa w dashboardzie OpenRouter
```

---

## Licencja

Projekt open-source do celów portfolio. Użycie komercyjne — skontaktuj się z autorem.

---

## Autor

Zbudowane jako projekt portfolio demonstrujący praktyki full-stack z AI w 2026: orkiestracja agentów, streaming, type safety, security-first API design.

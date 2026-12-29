<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja portugalska (S-75, GitHub 703)

- **Plan**: context/changes/portuguese-version/plan.md
- **Scope**: Phase 4 of 6
- **Reviewed phases**: 4
- **Date**: 2026-12-29
- **Verdict**: APPROVED
- **Findings**: 0 critical, 2 warnings, 3 observations

Zmiany przeciw 9dd9b223. Przegląd bez subagentów, przez sesję, która pisała fazę. Faza dopisuje portugalski do wspólnych testów i smoke; kod aplikacji zmieniają tylko poprawki F4 i F5, dodane po czerwonym CI.

Sprawdzone:

- Pełne e2e lokalnie na czterech projektach CI: `chromium` 891 zielonych i 255 pominiętych, `phone-360`, `pixel-7` i `tablet-768` razem 1368 zielonych i 2070 pominiętych, 0 czerwonych. Pominięte to testy przeznaczone dla innego rozmiaru ekranu. WebKit nie jest w tym zestawie.
- Smoke na `npm run preview`: zielony, `/pt/` i 17 stron kart.
- `npm test`: 3782 zielone, 0 błędów, 1 pominięty w kodzie. `npx astro check`: 0 błędów. `npm run lint`: 0 błędów, 1 ostrzeżenie w starym pliku archiwum. `npm run depcruise`: czysto.
- Druk do PDF: 131 arkuszy, każdy na jednej stronie (`decisions.md`, „Próbny wydruk”).

Każdy nowy test portugalski był czerwony na celowo zepsutym kodzie, w dwóch zbudowanych wariantach: polskie polecenia i pytanie przy wyjściu, złote zamiast euro, zapamiętana waluta pomijana, głośnik biorący pierwszy głos z listy, za duże litery w dymku i w linii, odstęp między literami w kółku, za długi tytuł w katalogu, brak miniatury, inne słowo mety w labiryncie. Smoke był czerwony po zmianie dwóch zdań stron i przy innym oczekiwanym `lang`.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | WARNING |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Papier (4.4, 4.5) i głośnik na telefonach (4.6) czekają na użytkowniczkę.

## Findings

### F1 — Granica słowa inna niż w pozostałych językach

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: tests/e2e/translations.ts (`pt`, `words`)
- **Detail**: Inne języki używają `\b`, które nie widzi końca słowa „você”. Lista portugalska sprawdza granice po literach Unicode. Na słownikach portugalskich ma 0 trafień, w pozostałych pięciu językach od 70 do 279.
- **Fix**: Nic do zrobienia.
- **Decision**: ACCEPTED

### F2 — Test labiryntu nie odróżnia portugalskiej kartki od polskiej

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/english-print.spec.ts (karta `labirynt`)
- **Detail**: Jedyne sprawdzane słowo tej kartki to „Meta”, takie samo po polsku. Przy polskich tekstach test kartki został zielony; czerwony był dopiero przy innym słowie mety. Test strony (`english-cards.spec.ts`) łapie polskie „Start”, bo jest na liście obcych słów, i był przy tym czerwony. Po hiszpańsku słowo mety też jest „Meta”.
- **Fix**: Zostaje; sprawdzanie także słowa startu to zmiana wspólnego testu dla wszystkich języków.
- **Decision**: ACCEPTED

### F3 — 17 kart i 11 gier zamiast 16 i 10

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: tests/e2e/translated-phone.spec.ts (`GAMES`), scripts/smoke.mjs
- **Detail**: „Policz” doszła po napisaniu planu. Wspólne testy, smoke i pomiar wydruku obejmują ją na kartce i w grze, w każdym sposobie odpowiedzi.
- **Fix**: Nic do zrobienia.
- **Decision**: ACCEPTED

### F4 — Polecenie Labiryntu liczbowego wychodziło z dymka na Linuksie

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Scope Discipline
- **Location**: src/lib/sheet/speech.ts (`fitsBubble`)
- **Detail**: Znalezione przez CI po otwarciu PR: 2258 testów zielonych, 1 czerwony. Lokalne e2e na Windows ma węższą czcionkę i było zielone.
- **Fix**: Dymek liczy cyfry według ich prawdziwej szerokości, więc zdanie łamie się na dwie linie. Zmienia to też łamanie poleceń tej karty po hiszpańsku i francusku przy części postaci. Nowy test w `speech.test.ts` był czerwony na starym kodzie.
- **Decision**: FIXED

### F5 — Polecenie Kodowania wychodziło z dymka w szerokiej czcionce

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Scope Discipline
- **Location**: src/components/SpeechBand.tsx
- **Detail**: Poziomy 1–3, tryb Zapisz. Znalezione przy pomiarze do F4; e2e sprawdzało w dymku tylko Poziom 4.
- **Fix**: Zmniejszona linia dymka nie ma odstępu między literami. Zmienia to też zmniejszone linie po angielsku, francusku, niemiecku i polsku. Test dymków mierzy w szerokiej czcionce także na Windows; dla Poziomu 1 był czerwony na starym kodzie.
- **Decision**: FIXED (zgoda użytkowniczki, 2026-12-29)

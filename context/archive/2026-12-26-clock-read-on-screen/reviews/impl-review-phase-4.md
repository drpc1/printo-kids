<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Zegar w trybie Odczytaj na ekranie

- **Plan**: context/changes/clock-read-on-screen/plan.md
- **Scope**: Phase 4 of 4 (część automatyczna)
- **Reviewed phases**: 4
- **Date**: 2026-12-26
- **Verdict**: APPROVED
- **Findings**: 0 critical, 3 warnings (poprawione), 2 observations

Przegląd zrobiła ta sama sesja, która pisała kod, bez osobnych agentów, więc to nie jest niezależna ocena.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Sprawdzone kryteria

- `npm test`: 3026 zielonych, 0 błędów, 1 pominięty (przed ostatnimi poprawkami układu w komponentach; reguły i teksty się potem nie zmieniły).
- `npm run lint`: 0 błędów, 1 ostrzeżenie w `context/archive/` sprzed tej zmiany. `npx astro check`: 0 błędów. `npm run depcruise`: bez naruszeń. `npm run build`: przechodzi.
- E2E na końcowym buildzie, cztery projekty Chromium: 723 zielone, 0 błędów. W tym gra, jej układ, głośnik, krzyżówka i Kodowanie na wspólnej powłoce.
- Po scaleniu z `main` (niemiecki w rejestrze, dopisane jego teksty): `npm test` 3169 zielonych, e2e gry, głośnika, angielskiego, „Jak to działa” i krzyżówki 130 zielonych.
- Mutacje `read-play.ts`: `stryker-results.md`.
- Zrzuty aplikacji obok makiety: `zrzuty/w4-*.png` i `zrzuty/m2-*.png`.
- Inne karty dostają powłokę bez nowych klas, a krzyżówka klawiaturę z domyślnymi propsami, więc ich widok się nie zmienia.

## Findings

### F1 — Plansza przejmowała kliknięcia klawiatury w poziomie

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/ClockReadPlay.tsx (`LAYOUT.controls`)
- **Detail**: Klawiatura i ✓ leżą w tej samej komórce siatki co plansza, a plansza jest pozycjonowana, więc była nad nimi. Na komputerze klawisze nie działały. Test układu porównywał tylko prostokąty i tego nie widział.
- **Fix**: `relative` na kolumnie sterowania. Test układu sprawdza też, że środek każdego przycisku trafia w ten przycisk; na wadliwym buildzie był czerwony.
- **Decision**: FIXED

### F2 — Postać przy pochwale zasłaniałaby pola

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/components/PlayPraise.tsx, src/components/ClockReadPlay.tsx
- **Detail**: W poziomie plansza to teraz tarcza z panelem, więc jej środek wypada przy polach.
- **Fix**: Miejsce pochwały można podać (`layoutClassNames.praise`); w „Zegarze” to tarcza. Pilnuje tego test układu.
- **Decision**: FIXED

### F3 — Strona „Jak to działa” nie mówiła o słowie pory dnia

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/i18n/messages/{pl,en}/how-it-works.ts
- **Detail**: Przy głosie sieciowym przeglądarka wysyła też słowo „rano” do swojej usługi głosu, a strona mówiła tylko o zdaniu polecenia.
- **Fix**: Dopisane w obu językach, w PRD i w AGENTS.md.
- **Decision**: FIXED

### F4 — Zmiana głośnika w trakcie czytania na iPhonie

- **Severity**: 👁 OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/hooks/useInstructionSpeech.ts (`speak`)
- **Detail**: Stuknięcie jednego głośnika, gdy czyta drugi, przerywa i od razu czyta. Safari na iOS potrafi wtedy zamilknąć (uwaga w kodzie z GitHub 683). Atrapa w testach tego nie pokaże.
- **Fix**: Sprawdzić na iPhonie razem z punktem 3.5. Gdy milczy, drugie stuknięcie ma tylko przerywać.
- **Decision**: ACCEPTED (bez zmiany w kodzie; użytkowniczka potwierdziła próby na stagingu 2026-12-27: „Wszystko działa”)

### F5 — Na najmniejszych telefonach w poziomie klawisz ma ok. 48 px

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/components/ClockReadPlay.tsx (`--panel`)
- **Detail**: Przy 667 × 331 i 568 × 320 szerszy panel zmniejszyłby tarczę. Od 740 × 310 klawisz ma 52 px.
- **Fix**: Wyjątek jest zapisany w PRD, US-53.
- **Decision**: ACCEPTED

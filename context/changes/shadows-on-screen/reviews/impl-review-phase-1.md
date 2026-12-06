<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Cienie” na ekranie (S-65)

- **Plan**: context/changes/shadows-on-screen/plan.md
- **Scope**: Phase 1 of 3
- **Reviewed phases**: 1
- **Date**: 2026-12-06
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 3 observations

Przegląd w głównym kontekście (bez agentów): diff fazy 1 to 10 plików, w tym 2 pliki kodu, wszystkie z planu. Bramki po commicie 74b288c2: test reguł 23/23, eslint na `play.ts` i `play.test.ts` czysty, prettier na dokumentach czysty; pełne `npm test`, `npm run lint`, `npx astro check`, `npm run depcruise` zielone przed commitem. Break-check: wyłączone przejęcie kreski w `setLink` → 3 testy czerwone, plik przywrócony. Ręczne 1.3 potwierdziła użytkowniczka w rozmowie.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | WARNING |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | WARNING |
| Success Criteria    | PASS    |

## Findings

### F1 — `linkedPicture` zwraca obrazek dla kropki obrazka spoza planszy

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/shadows/play.ts:46
- **Detail**: Funkcja jest eksportowana (plansza fazy 2 jej użyje), a dla `{ side: "picture", row: 9 }` przy 4 parach `state.links[9]` to `undefined`, różne od `null`, więc zwraca 9 zamiast `null`. Wywołania w `play.ts` są chronione `onBoard`, ale wywołanie z planszy już nie.
- **Fix**: Na początku `linkedPicture` zwracać `null`, gdy `!onBoard(state, dot)`, i dopisać asercję do testu „a dot off the board”.
- **Decision**: FIXED (guard onBoard w linkedPicture, test „a dot off the board has no line”)

### F2 — PRD: FR-058 i linia „Then” US-48 zmienione poza planem

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: context/foundation/prd.md (US-48 „Then”, FR-058 i jego Socrates)
- **Detail**: Plan przepisywał punkty 1–2 AC US-48. Dodatkowo „łączy stuknięciem kropkę obrazka z kropką jego cienia” zmieniło się na „łączy dwoma stuknięciami obrazek z jego cieniem” w US-48 i FR-058, a zdanie Socratesa w FR-058 nie odsyła już do makiety „przed planem”. Zmiana trzyma PRD w zgodzie z polem stuknięcia „obrazek albo kropka”. Prettier wyrównał też tabelę poziomów „Cieni” (same spacje).
- **Fix**: Bez zmian w kodzie; wymienić w opisie PR fazy 1.
- **Decision**: ACCEPTED (zmiana spójna z polem stuknięcia; wymieniona w opisie PR fazy 1)

### F3 — Stuknięcie nie przesuwa kursora klawiatury, inaczej niż w „Który nie pasuje”

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/lib/shadows/play.ts:25, :89
- **Detail**: `tapPicture` w `src/lib/odd-one-out/play.ts` ustawia `cursor` na stukniętym obrazku; `tapDot` zostawia kursor. Plan tego nie rozstrzyga. Skutek dla fazy 2: po stuknięciu palcem obwódka kursora (jeśli była) zostaje na starym miejscu, a strzałka rusza od niego.
- **Fix**: Zostawić (komentarz przy `cursor` to opisuje) i w fazie 2 rysować obwódkę kursora tylko po użyciu klawiatury.
- **Decision**: ACCEPTED (faza 2 rysuje obwódkę kursora tylko po użyciu klawiatury)

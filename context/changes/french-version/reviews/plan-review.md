<!-- PLAN-REVIEW-REPORT -->

# Plan Review: Wersja francuska (S-76)

- **Plan**: `context/changes/french-version/plan.md`
- **Mode**: Deep, bez subagenta (sprawdzenie w kodzie zrobione w tej samej sesji)
- **Date**: 2026-12-26
- **Verdict**: SOUND po poprawkach (przed nimi REVISE)
- **Findings**: 0 critical, 3 warnings, 2 observations

Przegląd robił ten sam agent, który pisał plan. Nie zastępuje decyzji użytkowniczki ani osoby znającej język.

## Verdicts

| Dimension             | Verdict przed | Po poprawkach |
| --------------------- | ------------- | ------------- |
| End-State Alignment   | PASS          | PASS          |
| Lean Execution        | PASS          | PASS          |
| Architectural Fitness | WARNING       | PASS          |
| Blind Spots           | WARNING       | PASS          |
| Plan Completeness     | WARNING       | PASS          |

## Grounding

- Ścieżki: istniejące pliki, które plan zmienia, są w repo na 8b6abc38. Brakuje tylko tych, które powstaną.
- Symbole: `breakSentence`, `instructionLines`, `partOfDayKey`, `pickVoice`, `DEFAULT_CURRENCY`, `GENDER_NAMES`, `PAGE_VOICE`, `TRANSLATIONS`, `REVIEWS` ✓
- Dwukropek wpisany w kod jest w czterech komponentach z planu. `ProfileCorner.tsx` bierze go ze słownika ✓
- Rozmiar napisu w kółku policzony ponownie przy 0,55 na literę: 5 liter 100% wszędzie; 6 liter 89,4–92,9% na kartce i 90,2% w grze; 7 liter 77–80%. Próg 85% rozdziela 6 i 7 liter ✓
- Progress: każde kryterium ma jeden wiersz, w fazach nie ma pól wyboru ✓
- `plan-brief.md` nie istnieje celowo (sekcja „Założenia” w planie).

## Findings

### F1 — Głos testowy dopiero w fazie 4, a typy wymagają go w fazie 3

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Architectural Fitness
- **Location**: Phase 3, punkt 5; Phase 4, punkt 1
- **Detail**: `PAGE_VOICE` w `tests/e2e/speech-mock.ts:40` ma typ `Record<LanguageId, MockVoice>`. Wpis `fr` w rejestrze bez głosu testowego daje czerwony `npx astro check`, czyli kryterium 3.2 nie da się spełnić.
- **Fix**: Przenieść wpis do fazy 3 i dopisać to do „Critical Implementation Details”.
- **Decision**: FIXED

### F2 — Kolizja fazy 2 z fazami 3 innych języków opisana tylko dla portugalskiego

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Blind Spots
- **Location**: Critical Implementation Details
- **Detail**: Nowy klucz `bar.choiceLabel` musi być w słowniku każdego języka z rejestru. Każda równoległa faza 3, także niemiecka i hiszpańska, dałaby po scaleniu czerwony test kompletności.
- **Fix**: Zakaz równoległości obejmuje wszystkie fazy 3.
- **Decision**: FIXED

### F3 — Kryterium miniatur nie mówiło, które się zmienią

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Phase 2, punkt 3 i kryterium 2.3
- **Detail**: Miniatura Kodowania zawsze rysuje kółko startu (`scripts/build-thumbnails.mjs:1063-1067`). Zmiana szacunku z 0,52 na 0,55 na pewno zmieni ją po hiszpańsku i portugalsku, a plan pisał „może być”.
- **Fix**: Nazwać dokładnie dwie miniatury i warunek, kiedy się zmieniają.
- **Decision**: FIXED

### F4 — Pytanie o nazwy kart pomijało trzy możliwości z researchu

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Otwarte pytania, 2
- **Detail**: Plan pisał, że wybór jest w sześciu miejscach, a research ma drugą nazwę także dla trzech innych kart.
- **Fix**: Dopisać je pod tabelą.
- **Decision**: FIXED

### F5 — Pomiar kółka w fazie 1 mógł czekać na fazę 2 innych języków

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Blind Spots
- **Location**: Phase 1, punkt 1
- **Detail**: Plan mówi, że faza 1 może ruszyć od razu, a pomiar kółka wyglądał na zależny od funkcji, której jeszcze nie ma w kodzie.
- **Fix**: Dopisać, że pomiar używa prawdziwej szerokości słowa i tamtej funkcji nie potrzebuje.
- **Decision**: FIXED

## Czego przegląd nie sprawdził

- Poprawności francuskich tekstów.
- Stanu kodu po fazach, które plan zakłada jako scalone.
- Szerokości „Départ” w czcionkach telefonów.

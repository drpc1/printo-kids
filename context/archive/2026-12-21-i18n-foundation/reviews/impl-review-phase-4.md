<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wielojęzyczność - fundament (F-04)

- **Plan**: context/changes/i18n-foundation/plan.md
- **Scope**: Phase 4 of 5
- **Reviewed phases**: 4
- **Date**: 2026-12-21
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 6 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Bramki (commit 37d21528):

- `npm test`: 2721 pass, 0 fail, 1 skipped. `speech-voice.test.ts` ma 20 przypadków: 10 polskich bez zmian oczekiwań i 10 angielskich.
- lint: 0 errors.
- depcruise, `astro check`, build: czyste.
- e2e Chromium na czterech projektach: 1396 passed, 1 failed. Błąd dotyczył `math-crossword.spec.ts:81` (Poziom 5) na tablet-768, to ten sam niestabilny test co w fazie 2. Powtórzony sam 6 razy: 6 z 6 przechodzi.
- Break-check: bez rangi regionu i bez puli „najpierw lokalne” 9 testów czerwonych; plik przywrócony.
- 4.4 (prawdziwy telefon) czeka na staging, zgodnie z decyzją użytkowniczki.

Zgodność z planem:

- `pickVoice(voices, language)` zastępuje `pickPolishVoice`.
- `useInstructionSpeech(language)` i `PlayShell` z `speech.language`.
- Wszystkie 10 kart podaje `"pl"`.
- Na `/en/sudoku` polski głos czyta polskie zdanie, a bez polskiego głosu głośnika nie ma.

Zasada z AGENTS.md (do usługi głosu trafia tylko zdanie polecenia) dalej obowiązuje. Nic z fazy 5 ani S-72 nie weszło.

## Findings

### F1 — Kolejność: region przed płcią głosu

- **Severity**: OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Plan Adherence
- **Location**: src/lib/play/speech-voice.ts:43-73
- **Detail**: W puli (lokalne albo sieciowe) najpierw liczy się region tagu (en-GB przed innymi en-_), potem płeć. Brytyjski męski głos wygrywa więc z amerykańskim kobiecym. Plan („en-GB wygrywa z innymi en-_”) i decyzja „Wariant angielskiego” to wspierają, ale decyzja „Głos głośnika” („w obu najpierw kobiecy”) da się czytać też odwrotnie. Dziś bez skutku: wszystkie polecenia są po polsku, a polski nie ma regionu.
- **Fix A ⭐ Recommended**: Potwierdzić „region przed płcią” i zapisać to w fazie 5 (słownik „Głośnik”, BL PRD).
  - Strength: Zgodne z kontraktem planu i z decyzją o en-GB; kod i testy już to mają.
  - Tradeoff: Brytyjski męski głos zamiast amerykańskiego kobiecego.
  - Confidence: HIGH — testy pinują ten przypadek.
  - Blind spot: Jak brzmią głosy na prawdziwych urządzeniach (S-72).
- **Fix B**: Płeć przed regionem (zamiana wag w `rank` i dwóch testów).
  - Strength: Zawsze najpierw kobiecy głos, bez względu na akcent.
  - Tradeoff: Amerykański akcent dla brytyjskiej wersji, gdy brytyjski głos jest męski.
  - Confidence: MEDIUM.
  - Blind spot: To samo.
- **Decision**: FIXED via Fix A (region przed płcią potwierdzone; zapisane w decisions.md, a do słownika i PRD w fazie 5)

### F2 — Faza 5 nie obejmuje wszystkich miejsc z regułą polskiego głosu

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: plan.md Phase 5
- **Detail**: Starą regułę albo `pickPolishVoice` mają też miejsca spoza listy fazy 5:
  - `context/foundation/test-plan.md:63` (ryzyko 25);
  - `context/foundation/roadmap.md:77`;
  - wiersze `prd.md` :775, :1111, :1134, :1645;
  - linia głośnika w `.github/PULL_REQUEST_TEMPLATE/release.md`, gdzie warto dopisać `/en/sudoku`.

  Sprawdzenie 5.1 przeszukuje tylko AGENTS.md, prd-index.md i słownik.

- **Fix**: Dopisać te pliki do fazy 5 i rozszerzyć wyszukiwanie w 5.1 o prd.md, test-plan.md i roadmap.md.
- **Decision**: FIXED (faza 5 planu: nowa zmiana 4 i rozszerzone 5.1)

### F3 — Brak testu na głos z samym „pl” bez regionu

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/play/speech-voice.test.ts
- **Detail**: Gdyby ktoś usunął `region === undefined ||`, głos z samym „pl” wygrałby z każdym „pl-PL”, także kobiecym, a testy zostałyby zielone.
- **Fix**: Test `[Adam "pl" lokalny, Paulina "pl-PL" lokalna]` → Paulina.
- **Decision**: FIXED (test „pl” bez regionu; usunięcie `region === undefined ||` daje czerwony test)

### F4 — `speech-mock.ts` rozpoznaje głośnik tylko po polskiej nazwie

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Architecture
- **Location**: tests/e2e/speech-mock.ts:42
- **Detail**: Na `/en/…` głośnik „Read the instruction” liczyłby się jako narzędzie palety w specach układu. Dziś żaden spec układu nie biega na `/en/`.
- **Fix**: Na S-72: atrybut `data-speaker` w `PlaySpeakButton` i selektor po nim w mocku.
- **Decision**: ACCEPTED (follow-ups na S-72)

### F5 — Wiersz 4.2 mówi „na projektach Chromium”, a spec biega tylko na `chromium`

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: plan.md Phase 4, Progress 4.2
- **Detail**: `play-speaker.spec.ts` od zawsze pomija projekty inne niż `chromium` (`beforeEach`).
- **Fix**: Przeformułować kryterium i wiersz Progress na „projekt `chromium` (spec pomija pozostałe)”.
- **Decision**: FIXED (kryterium i wiersz Progress 4.2 przeformułowane)

### F6 — Drobne na S-72

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: 10 komponentów `*Play.tsx`, src/lib/play/speech-voice.ts:57
- **Detail**:
  - `language: "pl"` stoi obok polskiej stałej w 10 miejscach; przy tłumaczeniu tekst i język muszą zmienić się razem.
  - Tag „en-Latn-GB” przegrałby z „en-GB”.
  - Zapas `?? language` nigdy nie działa i powtarza `tagOf` z `t.ts`.
- **Fix**: Bez zmian teraz; w S-72 jedno źródło `{ text, language }` dla polecenia.
- **Decision**: ACCEPTED (follow-ups na S-72)

<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja francuska (S-76, GitHub 704)

- **Plan**: context/changes/french-version/plan.md
- **Scope**: Phase 4 of 6
- **Reviewed phases**: 4
- **Date**: 2026-12-28
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 3 observations

Zmiany przeciw 5532b06c. Przegląd bez subagentów, przez sesję, która pisała fazę.

Sprawdzone na wersji z poprawką F1:

- Pełne e2e lokalnie na czterech projektach CI: `chromium` 819 zielonych, telefony i tablet zielone, 0 czerwonych.
- Smoke na `npm run preview`: zielony, `/fr/` i 17 stron kart.
- `npm test`: 3733 zielone, 0 błędów, 1 pominięty w kodzie. `npx astro check`: 0 błędów. `npm run lint`: 0 błędów, 1 ostrzeżenie w starym pliku archiwum. `npm run depcruise`: czysto.
- Druk do PDF: 86 arkuszy, każdy na jednej stronie (`decisions.md`, „Próbny wydruk”).

Każdy francuski test był czerwony na celowo zepsutym kodzie: polskie teksty w słowniku strony, złote zamiast euro, zapamiętana waluta pomijana, głos spoza Francji zastąpiony polskim, za duże litery w dymku i w linii, za duży napis w kółku, za długi tytuł w katalogu, zepsuta miniatura. Smoke był czerwony po zmianie dwóch zdań stron.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | WARNING |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Papier (4.4, 4.5) i głośnik na telefonach (4.6): użytkowniczka potwierdziła 2026-12-28.

## Findings

### F1 — „Départ” wchodziło na linię kółka startu

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Scope Discipline
- **Location**: src/components/CodingDrawings.tsx (`StartMarker`, `CentredText`)
- **Detail**: Faza 4 miała tylko sprawdzać, a pomiar znalazł błąd z fazy 2: róg słowa był 6,58 mm od środka kółka przy 5,98 mm wnętrza, w grze 4,00 przy 3,35. Litery dziedziczą ze strony 0,24 jednostki odstępu, której układ nie liczy. W CI doszłaby szersza czcionka DejaVu.
- **Fix**: Słowo ze zmniejszoną czcionką nie ma tego odstępu i jest pisane Arialem. Rozmiar bez zmian. „Start” (pl, en, de) bez zmian; „Inicio” i „Início” też są teraz węższe. Test kółka mierzy odległość od linii na kartce i w grze; na starym kodzie był czerwony po francusku i po hiszpańsku (w grze o 0,01).
- **Decision**: FIXED

### F2 — Test kółka mierzył do zewnętrznego brzegu linii

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/english-print.spec.ts (`shrunkWordRoom`)
- **Detail**: Dlatego „Départ” na linii przechodziło. Nowy pomiar obejmuje tylko słowa ze zmniejszoną czcionką. „Start” ma na Windows zapas, ale na Linuksie z DejaVu według szerokości liter dotyka linii, tak jak przed tą zmianą.
- **Fix**: Zostaje; „Start” na Linuksie to osobna decyzja, bo zmienia polską kartkę.
- **Decision**: ACCEPTED

### F3 — Dwie ciasne karty dopisane dla wszystkich języków

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: tests/e2e/english-print.spec.ts (`TIGHTEST`)
- **Detail**: „Od najmniejszego” i Szlaczki na Poziomie 3 są najciaśniejsze po francusku. Test dymka sprawdza je teraz w każdym języku z tabeli. Lista gier w `translated-phone.spec.ts` pochodzi z tabeli wspólnej.
- **Fix**: Nic do zrobienia.
- **Decision**: ACCEPTED

### F4 — Głos kanadyjski w jednym teście z meksykańskim

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: tests/e2e/play-speaker.spec.ts (`OTHER_REGIONS`)
- **Detail**: Zamiast kopii testu hiszpańskiego jest tabela dwóch regionów. Następny język dopisuje wiersz.
- **Fix**: Nic do zrobienia.
- **Decision**: ACCEPTED

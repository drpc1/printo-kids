<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Który nie pasuje - rysunki Cienie w regule kategorii (GitHub 498)

- **Plan**: context/changes/gh498-odd-one-out-shadows/plan.md
- **Scope**: Full plan (fazy 1-3 w jednym PR, bo faza 1 bez fazy 2 zostawiłaby kartę z niewidocznymi obrazkami)
- **Reviewed phases**: 1, 2, 3
- **Date**: 2026-11-28
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 2 observations

Przegląd własny (bez agentów): diff zgodny z planem; `npm test` 2108/2108, lint, depcruise, `astro check` czyste, e2e odd-one-out i shadows (chromium) 17/17, zrzuty karty z kolorami i bez w `card-trudny-*.png`.

## Findings

### F1 — Czarne cienie niektórych rysunków są mało czytelne

- **Severity**: OBSERVATION
- **Impact**: LOW
- **Dimension**: Safety & Quality
- **Location**: src/lib/odd-one-out/pictures.ts
- **Detail**: Bez kolorów rysunek to cień; np. „chatka z dachem do ziemi” jest czarnym trójkątem. Próg różnicy cieni chroni przed zlewaniem, nie przed nieczytelnością. Zapisane w Open Questions 14, do oceny na wydruku.
- **Fix**: Po wydruku ewentualnie wyrzucić nieczytelne rysunki z kategorii.
- **Decision**: ACCEPTED (czeka na wydruk autorki)

### F2 — Kolor rysunków może podpowiadać odpowiedź

- **Severity**: OBSERVATION
- **Impact**: LOW
- **Dimension**: Safety & Quality
- **Location**: src/lib/odd-one-out/generate.ts
- **Detail**: Z kolorami barwy rysunków nie są kontrolowane; rząd z samymi czerwonymi i jednym zielonym rysunkiem sugerowałby odpowiedź. Reguła koloru dotyczy tylko kształtów, a rysunki mają własne barwy, więc niezgodne z kategorią podpowiedzi są mało prawdopodobne.
- **Fix**: Gdyby wydruk to pokazał, dodać do wiersza sprawdzenie dominującej barwy.
- **Decision**: ACCEPTED

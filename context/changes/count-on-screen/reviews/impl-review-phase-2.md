<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Policz” na ekranie (S-80)

- **Plan**: context/changes/count-on-screen/plan.md
- **Scope**: Phase 2 of 3
- **Reviewed phases**: 2
- **Date**: 2026-12-28
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 4 observations

Przegląd zrobiła ta sama sesja, która pisała kod, bez dwóch subagentów ze skilla (nie było prośby o subagentów).

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | WARNING |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Sprawdzone komendy

- `npm test`: 3782 testy, 3781 przechodzi, 0 błędów, 1 pominięty.
- `npx astro check`: 0 błędów. `npm run depcruise`: bez naruszeń. `npm run build`: przechodzi. `npm run lint`: 0 błędów, 1 ostrzeżenie w starym pliku z `context/archive/`.
- `npx playwright test count-on-screen` na czterech projektach Chromium: 88 testów, przechodzą (część jest celowo pomijana na danym ekranie). Dwa z nich zawiodły za pierwszym razem z winy testu i po poprawce przechodzą.
- Regresja e2e: znalazła jedną listę kart na ekranie bez „Counting” w `english-catalog.spec.ts`; poprawiona. Pełny przebieg daje CI na PR.
- Zrzuty wszystkich odmian na 7 ekranach (360 × 640, 390 × 780, 740 × 360, 740 × 310, 768 × 1024, 1280 × 720, 1920 × 887) porównane z makietą: nic poza ekranem, nic na siebie nie nachodzi, trzy liczby na telefonie w poziomie mają 53 px (w makiecie 51).

Nie sprawdzone: prawdziwy telefon, Safari i prawdziwy głos przeglądarki (testy używają atrapy).

## Findings

### F1 — Polskie zdania głośnika są inne niż w planie

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/i18n/messages/pl/play.ts
- **Detail**: Plan miał „Policz obrazki. Postaw tyle samo kropek.” i „Policz obrazki. Wybierz, ile ich jest.”. Po napisaniu planu polecenia na kartce zmieniły się na jedno zdanie (GitHub 793), więc zdania na ekranie idą za nimi: „Postaw tyle kropek, ile jest obrazków.” i „Wybierz, ile jest obrazków.”.
- **Fix**: Zmienić zdania i tabelę głośnika w PRD.
- **Decision**: FIXED; brzmienie czeka na akceptację użytkowniczki

### F2 — ✓ pod polem na kropki w poziomie

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/components/CountPlay.tsx (`VIEW.kropki`)
- **Detail**: W makiecie ✓ stoi obok pola. Pole ma jednak stałe proporcje, więc obok ✓ miałoby na telefonie ok. 170 px szerokości, a kropka 17 px. Pod polem ✓ zostawia mu ok. 240 px.
- **Fix**: Zostawić.
- **Decision**: ACCEPTED

### F3 — Na dużym monitorze pole rzędu ma ograniczoną wysokość

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/components/CountPlay.tsx (`ROW_TALL`)
- **Detail**: Bez granicy pole z kilkoma obrazkami miałoby na 1920 px prawie 1400 px szerokości, a odpowiedź stałaby daleko obok. Widok jest jednym blokiem na środku, jak „Zegar”.
- **Fix**: Zostawić.
- **Decision**: ACCEPTED

### F4 — Plansza nie ma własnego pudełka

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Architecture
- **Location**: src/components/CountPlay.tsx (`PARTS`)
- **Detail**: Plansza i kolumna przycisków z `PlayShell` mają `display: contents`, żeby pasek, pole, odpowiedź, klawiatura i ✓ stały na jednej siatce. „Zegar” nakłada w tym miejscu jedną kolumnę na drugą. `PlayShell` nie zmienił się, używa tylko istniejącego `layoutClassNames`.
- **Fix**: Zostawić.
- **Decision**: ACCEPTED

### F5 — Kropki z klawiatury komputera można stawiać, ale nie zdejmować

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/CountPlayBoard.tsx (`DotsField`)
- **Detail**: Enter na polu stawia kropkę w pierwszym wolnym miejscu. Zdejmuje się je stuknięciem albo myszą. US-56 opisuje klawiaturę komputera tylko dla liczb.
- **Fix**: Zostawić.
- **Decision**: ACCEPTED

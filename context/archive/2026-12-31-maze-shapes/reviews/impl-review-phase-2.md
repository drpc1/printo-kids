<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Kształty na karcie labiryntu

- **Plan**: context/archive/2026-12-31-maze-shapes/plan.md
- **Scope**: Phase 2 of 4 (commit f24dc398)
- **Reviewed phases**: 2
- **Date**: 2026-12-31
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 5 observations

Przegląd zrobiła ta sama sesja, która napisała kod, bez osobnych agentów. To słabsze sprawdzenie niż świeże oko.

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

- `npm test` (puszczony w trzech równoległych częściach): 3958 zielonych, 0 czerwonych, 1 pominięty
- `npm run lint` (puszczony w trzech równoległych częściach): 0 błędów
- `npm run depcruise`: bez naruszeń
- `npx astro check`: 0 błędów
- `npm run build`: przeszedł
- E2E poza kryteriami fazy, `chromium`: `maze-reprint`, `print-margins`, `card-settings`, `profile-summary` i `level-bar` zielone. Jeden test „Cienie” w `card-settings` nie doczekał się strony w 5 s na obciążonym komputerze, a po powtórzeniu przeszedł. Pozostałe spece i projekty sprawdzi CI.
- Tymczasowy test (usunięty) na zbudowanej stronie, z kształtem wpisanym do pamięci przeglądarki: 5 kształtów na Poziomach 2, 3 i 6 pokazuje się po Generuj i drukuje na jednej stronie.

Celowe zepsucie kodu, za każdym razem czerwone testy: brak miejsca na grubość ściany, za duża „Meta” w Kole, znak na ścianie, labirynt przesuwający się bez postaci, ściany narysowane także w przejściach.

PDF `wydruk-faza-2.pdf`: 11 kart na 11 stronach A4. Po bokach karty o pełnej szerokości mają na obrazie 9,99 mm z lewej i 9,86 mm z prawej. Druga liczba wynika z PDF, w którym Chromium zaokrągla szerokość strony do 209,89 mm. Sama kartka ma 10 mm z obu stron.

Punkty ręczne 1.11, 2.6 i 2.7 czekają na ocenę użytkowniczki.

## Findings

### F1 — W Sercu nad postacią mogą wystawać łuki serca

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/maze/shaped-layout.ts (`blockTop`)
- **Detail**: Plan mówi, że biały pas nad znakiem równa się pasowi pod „Meta”. Znak stoi we wcięciu Serca, a na części poziomów łuki sięgają wyżej niż on. Pas liczy się wtedy od łuków, bo to one są najwyżej. Tak samo wyglądała makieta.
- **Fix**: Zostawić; test sprawdza pas od wyższego z tych dwóch miejsc i pozwala na to tylko Sercu.
- **Decision**: ACCEPTED

### F2 — Kształty są zmniejszone o mniej niż 1%

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/maze/shaped-layout.ts (`scale`)
- **Detail**: Siatka ma 190 mm, więc ściana na jej brzegu wchodziłaby w margines połową grubości (do 0,65 mm). Układ zmniejsza kształt tak, żeby cały tusz mieścił się w 10 mm. Alejka różni się od poziomu najwyżej o 8,6%, limit to 10%. Kwadraty zostają jak dotąd: ich ściana wchodzi w margines o 0,33 mm.
- **Fix**: Zostawić.
- **Decision**: ACCEPTED

### F3 — „Meta” w Kole bywa mniejsza

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/maze/shaped-layout.ts (`centreLabelSize`)
- **Detail**: Środek Koła na wyższych poziomach ma 10 mm promienia. „Meta” i „Ziel” mieszczą się tam w zwykłym rozmiarze 7, a dłuższe „Finish” i „Arrivée” są mniejsze, najmniej 4,5 na Poziomach 5 i 6.
- **Fix**: Obejrzeć na wydruku próbnym angielskim w fazie 4.
- **Decision**: PENDING (faza 4)

### F4 — Cienkie ściany Dużego sześcianu na cieniach

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/maze/shaped-layout.ts (`wallWidthOf`)
- **Detail**: Plan i makieta dają grubą linię tylko małym Sześcianom, a Duży sześcian ma 0,65 mm. Na ekranie ściany są czytelne, ale o druku czarno-białym rozstrzygnie dopiero kartka.
- **Fix**: Jeśli na wydruku giną, dać Dużemu sześcianowi 0,9 mm w `wallWidthOf`.
- **Decision**: PENDING (wydruk, punkt 1.11)

### F5 — Napis „Meta” pod Dużym sześcianem na Poziomie 6 obejmuje oba pola przy rogu

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/maze/shaped-layout.ts (`meta`)
- **Detail**: Pola przy dolnym rogu są tam wąskie, więc napis stoi pod oboma. Które jest metą, widać tylko po przerwie w ścianie.
- **Fix**: Ocenić na stronie 11 wydruku.
- **Decision**: PENDING (wydruk, punkt 1.11)

### F6 — Wymiary kartki przeniesione do `src/lib/maze/sheet.ts`

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: src/lib/maze/sheet.ts
- **Detail**: Pliku nie ma w planie. Kwadraty i nowe kształty czytają z niego te same pięć liczb, które wcześniej stały w `WorksheetGenerator.tsx`. Wartości się nie zmieniły. Inne karty mają taki sam plik.
- **Fix**: Zostawić.
- **Decision**: ACCEPTED

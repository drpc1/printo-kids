# Sekwencje Poziom 1: więcej różnych wierszy — Plan Brief

> Full plan: `context/changes/gh555-sekwencje-poziom1/plan.md`

## What & Why

Poziom 1 Sekwencji ma regułę `AB`, 5 pól i luka zawsze na końcu, więc wiersz to uporządkowana para różnych kształtów z 7: tylko 42 możliwe wiersze (GitHub 555, punkt D). Dopisujemy trzy kształty, żeby wybór rósł do 90 wierszy i karty rzadziej się powtarzały.

## Starting Point

Lista `SEQUENCE_SHAPES` ma 7 kształtów i jest wspólna dla wszystkich poziomów, kolorów, widoku gry i miniatur. Sudoku ma już gotowe ścieżki rombu, księżyca i kropli; Sekwencje korzystają już z jego ścieżek serca i krzyżyka. Przydział kredek zakłada najwyżej 9 kształtów na karcie.

## Desired End State

Lista ma 10 kształtów (dochodzą romb, księżyc, kropla), Poziom 1 ma 90 różnych wierszy, a pozostałe poziomy też zyskują wybór. Nowe kształty są czytelne w czerni i w kolorze. Karta z 10 kształtami daje dziesiątemu kredkę innego kształtu.

## Key Decisions Made

| Decision | Choice | Why (1 sentence) | Source |
| --- | --- | --- | --- |
| Mechanizm | 3 nowe kształty: księżyc, kropla, romb | Największy przyrost przy gotowych ścieżkach (42 → 90 wierszy) | User |
| Luka Poziomu 1 | zawsze na końcu | Najprostsze dla 4 lat, bez zmiany PRD ani silnika | User |
| Zasięg | wspólna lista, wszystkie poziomy | Jedna lista, bez nowego pola w poziomach | User |
| Kredki | cykliczny przydział przy więcej niż 9 kształtach | Żaden kształt nie wypada z koloru, bez nowego tokenu | Plan |
| Makieta | podgląd PNG, akceptacja przed kodem | Romb jest podobny do obróconego kwadratu | User |

## Scope

**In scope:** obrysy trzech kształtów, lista, kolory, testy, PRD i glosariusz.

**Out of scope:** miejsce luki, reguły, długość ciągu, pole `shapes` w poziomie, nowe kredki, punkty A i B z #555.

## Architecture / Approach

Skrypt poza produktem rysuje nowe kształty obok starych na rzędzie Poziomu 1. Po akceptacji trzy przypadki w `sequenceShapeOutline` (ścieżki ze Sudoku), trzy id w liście, cykliczne kredki i testy; na końcu PRD, glosariusz i pełny pakiet.

## Phases at a Glance

| Phase | What it delivers | Key risk |
| --- | --- | --- |
| 1. Makieta | Podgląd PNG nowych kształtów | Romb za podobny do kwadratu |
| 2. Kod | 10 kształtów, kolory, testy | Paleta gry z 10 kształtami nie mieści się na telefonie |
| 3. Dokumenty i weryfikacja | PRD, glosariusz, pakiet, impl-review | Przeoczone miejsce z liczbą 7 |

**Prerequisites:** akceptacja podglądu przed Fazą 2.
**Estimated effort:** ~2 sesje.

## Open Risks & Assumptions

- Dziesiąty kształt na karcie dzieli kredkę z innym; PRD mówi „jedna kredka na kształt”, więc dopisujemy wyjątek.
- Paleta gry z 10 kształtami i gumką może być za szeroka na małym telefonie; sprawdzi to e2e i ręczny przegląd.
- Czterolatek musi odróżnić księżyc, kroplę i romb od koła i kwadratu w czerni; ocenia to użytkowniczka na wydruku.

## Success Criteria (Summary)

- 10 kształtów, `npm test`, lint, `astro check`, build i e2e zielone.
- Użytkowniczka akceptuje podgląd przed kodem i potwierdza wydruk próbny.

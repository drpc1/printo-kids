# „Policz” (S-79) — skrót planu

> Pełny plan: `context/changes/count-card/plan.md`
> Framing: `context/changes/count-card/frame.md`

## What & Why

Dziecko, które umie policzyć do 5, ale nie zna cyfr, nie ma karty, na której samo zrozumie, co liczyć, i samo pokaże wynik. „Policz” prowadzi je od rysowania kropek do pisania liczby.

## Starting Point

Zasady karty są w PRD (US-54, US-55, FR-067, FR-068), a wygląd na zaakceptowanej makiecie. Kodu karty nie ma; katalog ma szesnaście kart w językach pl, en, de, es.

## Desired End State

Rodzic otwiera `/count`, wybiera poziom, na Poziomach 1–2 „Odpowiedź”, ewentualnie „Kolory”, i drukuje jedną stronę A4. „Odpowiedź” i kolory zostawiają te same obrazki w tych samych miejscach; nową kartę układa poziom albo Generuj.

## Key Decisions

| Decyzja          | Wybór                                                | Dlaczego                                                                | Skąd          |
| ---------------- | ---------------------------------------------------- | ----------------------------------------------------------------------- | ------------- |
| Poziomy          | do 5 i do 10 w rzędach; do 10 i do 20 wymieszane     | zakres liczenia i układ rosną razem                                     | użytkowniczka |
| „Odpowiedź”      | kropki (domyślna), zakreśl, wpisz; tylko Poziomy 1–2 | zapis nie zależy od tego, do ilu dziecko liczy                          | użytkowniczka |
| Układanie        | siatka, potem losowe przesuwanie                     | zawsze się udaje, bez zmiany PRD (limit sumy i mniejszy obrazek zbędne) | pomiar        |
| Obrazki a postać | pole zadania w stałym miejscu                        | zmiana postaci nie przesuwa obrazków                                    | plan          |
| Trzy liczby      | zawsze częścią karty na 1–2                          | zmiana „Odpowiedzi” nie losuje nowej                                    | plan          |
| Fazy             | logika, strona i języki, wydruk                      | podgląd przed budową strony                                             | użytkowniczka |
| Issue            | bez issue, 722 bez zmian                             | nic nie publikujemy                                                     | użytkowniczka |

## Scope

**In:** karta do druku, profil i ostatnie parametry, katalog, miniatura, umiejętność „Liczby”, „Jak to działa”, wszystkie języki rejestru.

**Out:** „więcej / mniej”, układ kostki, powyżej 20, wersja na ekranie, arkusze przeglądu tłumaczeń, zmiany reguł PRD.

## Architecture / Approach

`src/lib/count/` (poziomy, karta z regułami, układanie, generator, układ w mm, silnik) i wyspa React na `CardPage`, jak „Od najmniejszego”. Obrazki to ikony „Który nie pasuje” z ich kolorami.

## Phases at a Glance

| Faza                       | Co dostarcza                                   | Główne ryzyko                          |
| -------------------------- | ---------------------------------------------- | -------------------------------------- |
| 1. Logika karty            | moduł z testami i podgląd z kodu do akceptacji | rozrzucenie wygląda za równo           |
| 2. Strona, katalog, języki | działającą kartę w aplikacji                   | wspólne słowniki z pracami językowymi  |
| 3. Wydruk próbny           | potwierdzone wartości                          | dziecko nie liczy, tylko stawia kropki |

**Prerequisites:** brak. **Effort:** dwa PR-y z kodem i próba na wydruku.

## Open Risks & Assumptions

- Próby z dzieckiem jeszcze nie było; liczby i wymiary są startowe (Open Questions 33).
- Teksty de i es są startowe i czekają na przegląd w slice'ach językowych.

## Success Criteria (Summary)

- Każdy poziom i „Odpowiedź” drukują się jako jedna strona A4 z jedną sprawdzalną odpowiedzią.
- Obrazki nigdy się nie stykają.
- Dziecko rozumie polecenie i pokazuje wynik (sprawdzane po scaleniu, nie blokuje).

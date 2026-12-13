# Kategoria „Lato” — Plan Brief

> Full plan: `context/changes/gh563-lato/plan.md`

## What & Why

Od 1.06 do 31.08 rodzic ma na pasku kategorii (symetria, nonogram, dyktando, „Skopiuj obrazek”) kategorię „Lato” z letnimi obiektami i kształtami, a „Cienie” dostają letnie rodziny rysunków. Wiosna (#562) jest gotowa, Lato (#563) jest następne.

## Starting Point

Mechanizm okna dat jest gotowy (`template-format.ts`); wiosna dała wzór: `objects/wiosna.ts`, kształty w `shapes.ts`, rodziny „Cienie” z arkuszy. Truskawka, ananas, kaktus, słonecznik, latarnia, biedronka, parasol, arbuz, rożek z lodami i łódka z masztem już istnieją w innych kategoriach.

## Desired End State

W oknie dat „Lato” stoi na pasku, losuje karty z ≥4 obiektami w każdym rozmiarze; poza oknem znika, zapamiętane czyta się jako „Wszystkie”. Dyktando ma letnie kształty, „Cienie” letnie rodziny, PRD i „Jak to działa” to opisują.

## Key Decisions Made

| Decision               | Choice                                                                                                     | Why                                       | Source |
| ---------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------ |
| Okno dat               | 1.06–31.08                                                                                                 | Spójne z postaciami (#512)                | Plan   |
| Istniejące obiekty     | Dostają Lato obok starych kategorii                                                                        | Kategoria ma ok. 14 obiektów od startu    | Plan   |
| Nowe obiekty szablonów | 8 z issue (lody, słońce, arbuz, parasol, muszla, rozgwiazda, namiot, krab); makieta rozstrzyga odpadnięcia | Pełna lista, margines na 4×12             | Plan   |
| Kształty               | Żaglówka, rower, wiaderko, flaming, krab, muszla                                                           | Użytkowniczka dodała kraba i muszlę       | Plan   |
| Arkusze Gemini         | Wszystkie 5 (L1–L5) od razu                                                                                | Jedna runda; pomiar odrzuci słabe rodziny | Plan   |
| Fazy                   | 5: makieta, kategoria+obiekty, kształty, Cienie, dokumenty                                                 | Faza Cieni czeka na arkusze               | Plan   |

## Scope

**In scope:** kategoria Lato, obiekty szablonów, kształty dyktanda i „Skopiuj obrazek”, rodziny „Cienie”, PRD, glosariusz, „Jak to działa”, testy i e2e.

**Out of scope:** Jesień (#564), okna dat dla „Cieni”, ręczne wyjątki poziomów rodzin, zmiany mechanizmu okien, próbny wydruk (po merge).

## Architecture / Approach

Makieta w folderze zmiany (skrypty rysują obiekty na siatce, podglądy PNG) i zatwierdzenie przez użytkowniczkę, potem emitowanie zatwierdzonych danych do kodu skryptami `emit-*.mts`. „Cienie” przez `shadows-cutout.mjs` i pomiar poziomu.

## Phases at a Glance

| Phase                  | What it delivers                             | Key risk                                        |
| ---------------------- | -------------------------------------------- | ----------------------------------------------- |
| 1. Makieta             | Podglądy obiektów i kształtów, prompty L1–L5 | Szerokie obiekty i lody nie mieszczą się w 4×12 |
| 2. Kategoria i obiekty | Wpis `lato`, `lato.ts`, testy, e2e           | Mniej niż 4 obiekty w rozmiarze                 |
| 3. Kształty            | Letnie kształty dyktanda                     | Cienkie części (flaming, rower)                 |
| 4. Cienie              | Letnie rodziny po pomiarze                   | Podobne cienie, nakładanie z `plaza`            |
| 5. Dokumenty           | PRD, glosariusz, strona                      | Niespójne liczby                                |

**Prerequisites:** arkusze Gemini od użytkowniczki (faza 4), akceptacja makiety (faza 1).
**Estimated effort:** ~5–6 sesji, jedna na fazę.

## Open Risks & Assumptions

- Lody, parasol, arbuz mogą odpaść w 4×12.
- Pozy kraba (L5) mogą mieć zbyt podobne cienie.
- `workerd.exe` zablokowany: e2e tylko w CI, stronę sprawdza użytkowniczka.

## Success Criteria (Summary)

- „Lato” działa w oknie i znika poza nim, każda karta ma jedno rozwiązanie.
- Letnie kształty i rodziny „Cieni” zatwierdzone przez użytkowniczkę.
- Bramki zielone, dokumentacja zgodna z kodem.

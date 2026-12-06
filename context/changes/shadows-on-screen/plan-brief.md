# Karta „Cienie” na ekranie (S-65) — Plan Brief

> Full plan: `context/changes/shadows-on-screen/plan.md`
> Research: `context/changes/shadows-on-screen/research.md`

## What & Why

Dziecko rozwiązuje kartę „Cienie” na ekranie urządzenia rodzica: łączy dwoma stuknięciami obrazek z jego cieniem, sprawdza ✓, a za dobre rozwiązanie chwali je postać (US-48, FR-058). Na papierze karta ćwiczy spostrzegawczość, a prowadzenie kreski jest kosztem; ekran przejmuje też sprawdzanie, które dziś robi rodzic.

## Starting Point

Powłoka widoku gry (`PlayShell`) i pięć kart na ekranie (sudoku, „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje) są na `main`; tag „Interaktywna” to cecha `onScreen`. Karta „Cienie” ma odpowiedź (`answerOf`) i rysunek obrazka i cienia (`PictureInField`), ale nie ma widoku gry.

## Desired End State

Na stronie „Cienie” jest „Rozwiąż na ekranie”. Dziecko stuka obrazek albo jego kropkę, potem cień (albo odwrotnie) i widzi grubą zieloną kreskę; stuknięcie połączonej kropki ją zdejmuje. Po ✓ złe kreski są bordowe, bez dobrej pary; dobre rozwiązanie daje pochwałę i „Nową kartę”. Wszystko mieści się bez przewijania na telefonie, tablecie i komputerze. „Cienie” mają tag „Interaktywna”, a makiety nie ma.

## Key Decisions Made

| Decision                     | Choice                                                | Why (1 sentence)                                               | Source   |
| ---------------------------- | ----------------------------------------------------- | -------------------------------------------------------------- | -------- |
| Stuknięcie połączonej kropki | zdejmuje kreskę (wariant A)                           | Prostsze niż kreska czekająca na przeniesienie.                | Makieta  |
| Wygląd kreski                | gruba, w kolorze akcentu (`--primary`)                | Spójna z obwódką „Który nie pasuje”, dobrze widoczna.          | Makieta  |
| Zły wynik                    | zła kreska bordowa (`--destructive`), bez dobrej pary | Ten sam kolor błędu co ramki na innych kartach.                | Makieta  |
| Pole stuknięcia              | obrazek albo kropka (cała połowa rzędu)               | Daje 56 px także w poziomie; dziecko stuka w to, na co patrzy. | Plan     |
| Zależność od S-64            | żadna; prerequisite S-65 → S-61                       | S-64 nie zmienia kodu wspólnego.                               | Research |
| Makieta                      | usunięta w fazie 3, skrypt w archiwum zmiany          | Nic tymczasowego na prod.                                      | Plan     |
| Klawiatura                   | strzałki, Spacja (stuknięcie), Enter (✓), Backspace   | Jak na innych kartach na ekranie.                              | Plan     |

## Scope

**In scope:** reguły gry z testami; plansza i widok na `PlayShell`; przycisk na stronie; e2e przepływu i układu; słownik, PRD (US-48, OQ 27 zamknięte), roadmapa; tag `onScreen` i zdanie w opisie karty; usunięcie makiety.

**Out of scope:** przeciąganie kreski; „Pokaż rozwiązanie”; zapis gry; inny wariant złego wyniku (S-57); zmiany powłoki, karty do druku i generatora; Stryker (S-59).

## Architecture / Approach

`src/lib/shadows/play.ts` trzyma stan (kreska dla każdego obrazka, zaznaczona kropka, kursor, `dirty`, `solved`, złe kreski) jako czyste funkcje. `ShadowsPlayBoard` rysuje SVG z obrazkami przez `PictureInField`, kreskami i polami stuknięcia; `ShadowsPlay` łączy stan z `PlayShell`; `ShadowsGenerator` otwiera widok jak `OddOneOutGenerator`.

## Phases at a Glance

| Phase                      | What it delivers                                             | Key risk                                                 |
| -------------------------- | ------------------------------------------------------------ | -------------------------------------------------------- |
| 1. Reguły gry i dokumenty  | `play.ts` z testami; słownik, PRD, roadmapa, notatka decyzji | PRD i słownik edytowane też przez inne sesje (konflikty) |
| 2. Widok gry i integracja  | Plansza, widok, przycisk, e2e przepływu                      | Obrazki rastrowe mrugające przy stuknięciu               |
| 3. Układ, tag i domknięcie | E2E układu, tag i opis, usunięcie makiety                    | 6 par w poziomie na granicy 56 px                        |

**Prerequisites:** S-61 (powłoka), S-66 (cecha `onScreen`), makieta i decyzje użytkowniczki (2026-12-06) — wszystko na `main`.
**Estimated effort:** ~3 sesje, po jednym PR na fazę.

## Open Risks & Assumptions

- Czy dziecko 5–6 lat rozumie kreskę z dwóch stuknięć, sprawdzi test z dzieckiem na stagingu po fazie 2.
- Zaznaczenie złej kreski może zdradzać zawężenie (np. przy 4 parach); to ryzyko dotyczy wszystkich kart i rozstrzyga OQ 23.

## Success Criteria (Summary)

- Dziecko łączy wszystkie pary stuknięciami, widzi bordowe złe kreski i pochwałę po dobrym rozwiązaniu, bez tekstu i bez przewijania.
- Rodzic widzi „Cienie” jako kartę interaktywną w katalogu i w „Jak to działa”.

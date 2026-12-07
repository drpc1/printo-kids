---
change_id: shadows-on-screen
date: 2026-12-04
researcher: Claude (sesja S-65)
git_commit: 27abdd39
branch: claude/shadows-on-screen-ddcf52
topic: "Karta „Cienie” na ekranie: co jest gotowe, czego brakuje, co bierze z S-64"
status: complete
last_updated: 2026-12-04
---

# Research: karta „Cienie” na ekranie (S-65)

## Pytania

1. Czy S-65 potrzebuje czegokolwiek technicznego z S-64 (Sekwencje na ekranie), który roadmapa wpisuje jako prerequisite?
2. Co ze wspólnej powłoki widoku gry (S-56, S-61, S-62) „Cienie” biorą bez zmian, a co jest nowe?
3. Skąd widok gry weźmie karty, odpowiedź, obrazki i cienie?
4. Co musi rozstrzygnąć makieta przed planem (PRD Open Questions 27)?
5. Które pliki dzielimy z równoległymi S-63, S-64 i S-66?

## Odpowiedzi

### 1. S-64 → S-65: nic technicznego

S-64 nie dodaje ani nie zmienia kodu wspólnego. Diff `origin/main...origin/claude/sequences-on-screen-fb82c8` (stan 2026-12-04) zmienia 7 plików: plan i review S-64, `SequenceGenerator.tsx`, nowe `SequencePlay.tsx`, `SequencePlayBoard.tsx`, `SequenceShapeGlyph.tsx` i `tests/e2e/sequences-on-screen.spec.ts`. `PlayShell`, `PlayControls`, `PlayPraise`, `CardPage` i `useCardPage` są bez zmian. Plan S-64 mówi wprost, że powłoka się nie zmienia (`context/changes/sequences-on-screen/plan.md:5`, `:31` na gałęzi S-64); faza 1 S-64 (słownik, PRD, roadmapa, `package.json`, `src/lib/sequence/play.ts`) jest już na `main` (f7807cb6). `SequenceShapeGlyph` rysuje kształty sekwencji i „Cienie” go nie używają.

Wniosek: prerequisite S-65 to S-61 (powłoka), nie S-64. Proponowana poprawka roadmapy: `S-65 Prerequisites: S-61 (powłoka widoku gry; z S-64 nic nie bierze, decyzja 2026-12-04)`, jak już zapisano dla S-64 (`context/foundation/roadmap.md:205`). Kolejność S-61 → … → S-65 w „Strumieniu C” (`roadmap.md:65`) zostaje jako kolejność dostarczania, ale nie jako zależność. Zostaje blocker „makieta linii” (`roadmap.md:216`).

### 2. Wspólna powłoka: brana bez zmian

- `PlayShell` (`src/components/PlayShell.tsx:31`) daje pełny ekran, strzałkę wyjścia, wpis w historii, „Gra trwa. Wyjść?”, pochwałę i przycisk nowej karty. Karta podaje `board`, `boardAspect`, `controls` (może być `null`), `action` (✓) i `onGameKey`. „Który nie pasuje” podaje `controls={null}` (`src/components/OddOneOutPlay.tsx:113`); „Cienie” też nie mają palety.
- `RoundButton` (`src/components/PlayControls.tsx:57`) to ✓ i „Nowa karta”.
- `WrongRowMark` (`src/components/WrongRowMark.tsx:8`) to przerywany prostokąt w kolorze akcentu. Dla „Cieni” zły wynik dotyczy pary, czyli kreski; czy ramka obejmie oba końce, czy sama kreska zmieni wygląd, rozstrzyga makieta (wariant startowy OQ 23: wskazać złe, bez dobrej odpowiedzi).
- Integracja na stronie karty: stan `playing`, `onPlay` i `playDisabled={view.kind !== "showing" || waitingForChild}` w `CardPage`, widok z `view.verified.card`, `onNewCard={handleGenerate}` (`src/components/OddOneOutGenerator.tsx:43`, `:120–145`; przycisk „Rozwiąż na ekranie” w `src/components/CardPage.tsx:197–202`). `ShadowsGenerator.tsx` tego jeszcze nie ma.
- Reguły gry to czyste funkcje w `src/lib/<karta>/play.ts` z testem `play.test.ts` (wzór: `src/lib/odd-one-out/play.ts`: `startPlay`, `tap…`, `pressKey`, `canCheck`, `checkPlay`, `playInProgress`; stan z `dirty`, `solved`, `wrong`, `cursor`).
- E2E: para spec przepływu i spec układu na projektach Chromium (`tests/e2e/odd-one-out-on-screen.spec.ts`, `tests/e2e/odd-one-out-on-screen-layout.spec.ts`).

Nowe w S-65: mechanika „dwa stuknięcia → kreska” (stan: kreski jako przypisanie obrazek → cień, oczekująca kropka), rysowanie kresek na planszy, zły wynik dla pary.

### 3. Dane karty

- `ShadowsCard { levelId, pictures, shadowOrder }` (`src/lib/shadows/card.ts:5`). Odpowiedź: `answerOf(card)` zwraca dla obrazka (lewy rząd) rząd jego cienia po prawej (`card.ts:29`). Sprawdzenie gry to porównanie przypisań dziecka z `answerOf`; jedną odpowiedź gwarantuje generator (`shadowsCardProblems`: permutacja, żaden cień w swoim rzędzie, cienie różne o próg; `card.ts:57`).
- Liczba par: 4 / 5 / 6 / 6 na Poziomach 1–4 (`src/lib/shadows/levels.ts:75`, `:85`, `:95`, `:105`). Najciaśniejszy układ: 6 par.
- Rysowanie: `PictureInField` z `src/components/ShadowPicture.tsx` rysuje obrazek albo cień (`shadow` true/false) w polu `{x, y, size}`, wektorowy albo rastrowy; użyty przez `ShadowsSheet` (`src/components/ShadowsSheet.tsx:55–56`). Plansza gry może go użyć bez zmian.
- Układ papieru (`src/lib/shadows/layout.ts:39`): obrazek w lewej kolumnie, cień w prawej, kropka po wewnętrznej stronie każdego, środek wolny na kreskę. Wymiary w `SHADOWS_SHEET` (`src/lib/shadows/sheet.ts`): kropka r = 1,8 mm, 8 mm od pola.
- Obrazki rastrowe leżą w `public/shadows/<rodzina>-<n>.png` i `-cien.png` (898 plików, 50 rodzin rastrowych); `ShadowsGenerator` dociąga obrazy pokazanej karty z wyprzedzeniem (`ShadowsGenerator.tsx:39–47`), więc widok gry dostaje je z pamięci przeglądarki.
- `generateShadowsCard(random, level, previousKey)` (`src/lib/shadows/generate.ts:46`) działa w Node (importy z `.ts`), więc makieta może brać prawdziwe karty z generatora, jak makieta sudoku (`context/changes/interactive-cards-sudoku/mockup.mts`).

### 4. Do rozstrzygnięcia na makiecie (OQ 27)

PRD US-48: „Kropka ma jedną kreskę: stuknięcie połączonej kropki zdejmuje jej kreskę, a nowe stuknięcie po tej samej stronie przenosi kreskę.” Zdanie da się czytać na dwa sposoby; makieta pokazuje oba:

- A „zdejmij”: stuknięcie połączonej kropki od razu zdejmuje jej kreskę.
- B „przenieś”: stuknięcie połączonej kropki ją zaznacza (kreska zostaje), stuknięcie kropki po drugiej stronie przenosi kreskę, drugie stuknięcie tej samej kropki zdejmuje kreskę.

W obu wariantach: zaznaczona kropka i stuknięcie innej kropki po tej samej stronie przenosi zaznaczenie; połączenie z kropką, która ma już kreskę, przejmuje ją (stara kreska znika).

Ponadto: kolor kreski (jeden kolor akcentu, czarny ołówek albo inna kredka na każdą parę, co pomaga przy krzyżujących się kreskach), grubość, pole stuknięcia (sama kropka ≥ 56 px albo cały obrazek z kropką) i wygląd złej pary.

Układ: na `phone-360` w poziomie (ok. 360 × 640 px obrócone) 6 rzędów ma ok. 55–58 px na rząd po odjęciu marginesów; pole stuknięcia ≥ 56 px przy samej kropce jest na granicy, a przy całej połowie rzędu (obrazek + kropka) mieści się. Liczby potwierdzi spec układu, jak przy S-62 (58 px na rząd, `context/archive/2026-12-04-odd-one-out-on-screen/plan.md`).

### 5. Pliki wspólne z równoległymi sesjami

- `context/domain/glossary.md` (sekcja „Karty na ekranie”, `:139`), `context/foundation/prd.md`, `context/foundation/roadmap.md`, `package.json` (skrypt `test`): dopisujemy wiersze, konflikty do rozwiązania przy scaleniu.
- `src/lib/cards.ts`: zdanie o ekranie w opisie karty `cienie` i przestawienie `onScreen` to mechanizm S-66; robimy je po scaleniu S-66 albo jako osobny krok (S-64 faza 3 też tu pisze).
- Pliki tylko S-65: `src/lib/shadows/play.ts`, `play.test.ts`, `src/components/ShadowsPlay.tsx`, `ShadowsPlayBoard.tsx`, `ShadowsGenerator.tsx`, `tests/e2e/shadows-on-screen*.spec.ts`.

## Ograniczenia

- Pełnej treści `SequencePlay*.tsx` nie czytano; wniosek o braku wspólnego kodu opiera się na liście zmienionych plików i planie S-64.
- Wartości układu (px na rząd) to szacunek; mierzy je spec układu po implementacji.

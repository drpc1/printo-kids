<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Kodowanie na ekranie (S-68)

- **Plan**: context/changes/coding-on-screen/plan.md
- **Scope**: Phase 4 of 4
- **Reviewed phases**: 4
- **Date**: 2026-12-17
- **Verdict**: NEEDS ATTENTION
- **Findings**: 0 critical, 3 warnings, 2 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | WARNING |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | WARNING |
| Pattern Consistency | PASS    |
| Success Criteria    | WARNING |

## Zakres przeglądu

Zmiany przygotowane do commita fazy 4:

- **Komponenty:** `CodingPlay.tsx`, `CodingPlayBoard.tsx`, `PlayControls.tsx` (opcjonalne `className` w `PaletteButton`).
- **Nowe hooki:** `src/hooks/useElementSize.ts` i `src/hooks/useWideBoardAspect.ts`.
- **Testy e2e:** nowy `tests/e2e/coding-on-screen-layout.spec.ts` oraz poprawiony komentarz w `coding-on-screen.spec.ts`.
- **Usunięty plik:** `public/mockup-coding.html`.
- **Dokumentacja:** słownik, `prd-index.md`, roadmapa (S-68 `done`), Progress (wiersz 3.4).

## Odstępstwa od planu przyjęte bez uwag

- Plansza mierzy własne pudełko i układa pola pod kratką albo w bloku obok niej. Plan zostawiał ostateczny układ testowi układu. `codingBoardAspect` z fazy 2 zniknął i nic go już nie importuje.
- Poziom 4 w poziomie: jedna siatka 3 kolumn (liczby 3×3, pod nimi strzałki, gumka i ✓) zamiast strzałek obok liczb. Przy 780×360 paleta szersza niż 3 kolumny nie zostawia miejsca na planszę. Drugi ✓ w siatce działa tak samo jak w `SequencePlay.tsx:235,240`. Ukryty ✓ ma `display:none`, więc `getByRole("button", { name: "Sprawdź" })` znajduje jeden przycisk.
- Paleta Poziomów 1–3 w poziomie to siatka 2 kolumn. Próg 56 px jest sprawdzany.
- Odstęp między polami to 4 px zamiast 6 px z makiety. Próg 44 px jest sprawdzany.
- Inne karty nie zmieniają się. Pozostali użytkownicy `PaletteButton` nie podają `className`.

## Sprawdzenia automatyczne

| Sprawdzenie                                                                                    | Wynik                                     |
| ---------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `npm test`                                                                                     | 2549 pass, 0 fail                         |
| `npm run lint`                                                                                 | 0 błędów (1 dawne ostrzeżenie w archiwum) |
| `npx astro check`                                                                              | 0 błędów                                  |
| `npm run depcruise`                                                                            | bez naruszeń                              |
| e2e układu, przepływu i katalogu (chromium, phone-360 z poziomem 780×360, pixel-7, tablet-768) | 79 pass                                   |

Sprawdzenie celowym błędem: przyciski Poziomu 4 zmniejszone do 32 px. Test układu na `phone-360` nie przeszedł w pionie i w poziomie. Plik przywrócony.

Pomiar 80 kart Poziomu 4 Zapisz przy 780×360: od 5 do 13 pól, najmniejsze pole 44,5 px (przy 13 polach), żadne poniżej 44 px. Zrzut Playwrightem przy 780×360 trafił jednak od razu kartę z 16 polami: pola miały około 40 px, a wszystko mieściło się bez przewijania.

## Findings

### F1 — Karty Poziomu 4 z 15 i więcej polami mają w poziomie pola poniżej 44 px

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Plan Adherence
- **Location**: src/components/CodingPlayBoard.tsx (wybór układu bez spełnionych progów)
- **Detail**: Plan wymaga pola ≥ 44 px. Przy 780×360 karta z 15–18 polami (`maxAnswers` 18) dostaje pola około 40 px. Kratka ma wtedy ≥ 24 px i nic się nie przewija. Takie karty są rzadkie: w 80 losowaniach było co najwyżej 13 pól, ale jedna karta z 16 polami trafiła się na zrzucie. Test układu sprawdza tylko karty z ≥ 9 polami, więc tego przypadku nie łapie.
- **Fix A ⭐ Recommended**: Zapisać wyjątek w planie: w poziomie, na Poziomie 4 z ≥ 15 polami, pole ma co najmniej 40 px i nic się nie przewija.
  - Strength: Generator i druk zostają bez zmian, zgodnie z „What We're NOT Doing”. Zmienia się tylko kilka pikseli na rzadkich kartach.
  - Tradeoff: Plan dopuszcza wyjątek od progu 44 px.
  - Confidence: HIGH — rozmiary są zmierzone, a 40 px to nadal duży cel dotyku.
  - Blind spot: Nie mierzono najdłuższych kart na prawdziwym telefonie.
- **Fix B**: Ograniczyć `maxAnswers` Poziomu 4 do 14.
  - Strength: Próg 44 px obowiązuje zawsze.
  - Tradeoff: Zmienia generator i kartę do druku, czego plan nie obejmuje. Potrzebne testy generatora.
  - Confidence: MEDIUM.
  - Blind spot: Wpływ na różnorodność kart Poziomu 4.
- **Decision**: FIXED (Fix A) — wyjątek w addendum planu; test układu stosuje próg 40 px przy ≥ 15 polach

### F2 — `useWideBoardAspect` szuka kolumny sterowania przez `parentElement.parentElement`

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Architecture
- **Location**: src/hooks/useWideBoardAspect.ts:28-30
- **Detail**: Hook dochodzi do kolumny sterowania `PlayShell` i do widoku przez dwa poziomy `parentElement`. Gdy `PlayShell` owinie `controls` w dodatkowy element, hook po cichu zostanie przy wartości zapasowej i plansza w poziomie się zmniejszy. Do tego `ResizeObserver` obserwuje widok i `controls`, a nie kolumnę. Zmiana jej szerokości (na przykład ✓ zamienia się w „Nowa karta” po pochwale) nie przelicza proporcji do następnej zmiany rozmiaru.
- **Fix A ⭐ Recommended**: Zostawić pomiar w hooku, obserwować też kolumnę i jej dzieci, a w komentarzu `PlayShell` zapisać, że `controls` ma być bezpośrednim dzieckiem kolumny.
  - Strength: Mała zmiana na koniec slice'a, `PlayShell` i inne gry bez zmian. Test układu w poziomie złapie rozjazd struktury.
  - Tradeoff: Sprzężenie przez DOM zostaje, choć opisane po obu stronach.
  - Confidence: HIGH.
  - Blind spot: Ktoś zmieniający `PlayShell` musi zauważyć komentarz.
- **Fix B**: `PlayShell` przyjmuje `boardAspect: "fill"`, wtedy w poziomie środek ma `minmax(0,1fr)`, kolumny boczne `auto`, a plansza sama mierzy swoje pudełko (bez `useWideBoardAspect`).
  - Strength: Czysty kontrakt powłoki, bez chodzenia po DOM.
  - Tradeoff: Zmienia wspólną powłokę wszystkich gier. Potrzebne sprawdzenie układu innych gier.
  - Confidence: MEDIUM — siatka 1fr/auto/1fr powłoki może inaczej rozdzielać miejsce.
  - Blind spot: Testy układu innych gier w poziomie.
- **Decision**: FIXED (Fix A) — hook obserwuje kolumnę i jej dzieci (także po zamianie ✓ na „Nowa karta”); zależność opisana w hooku i w `PlayShell`

### F3 — Test układu mierzy pudełka raz, zaraz po pokazaniu widoku

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/coding-on-screen-layout.spec.ts (`expectFits`)
- **Detail**: Po otwarciu widoku układ przelicza się kilka razy (`matchMedia` → proporcje → `ResizeObserver` → układ planszy). Pojedynczy pomiar może trafić stan pośredni, więc test może być niestabilny w CI.
- **Fix**: Objąć asercje geometrii `expect(async () => …).toPass()`.
- **Decision**: FIXED — asercje geometrii w `expect(...).toPass()`

### F4 — Test układu nie sprawdza obrazków Wykonaj

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/coding-on-screen-layout.spec.ts
- **Detail**: Obrazki w trybie Wykonaj są częścią kratki, a nie przyciskami palety, więc test nie mierzy ich rozmiaru. Kratka ma ≥ 24 px, czyli tyle samo, ile ma obrazek.
- **Fix**: Bez zmiany. Próg kratki pokrywa też obrazki.
- **Decision**: ACCEPTED — próg kratki pokrywa obrazki

### F5 — S-68 oznaczony `done` w roadmapie przed zielonym PR

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: context/foundation/roadmap.md
- **Detail**: Plan mówi, że S-68 dostaje `done` po zielonym PR fazy 4. Zmiana jest w tym samym PR, więc trafi na `main` dopiero po zielonym CI.
- **Fix**: Bez zmiany.
- **Decision**: ACCEPTED — zmiana wchodzi na `main` dopiero z zielonym PR

## Triage

| Decyzja  | Uwagi          |
| -------- | -------------- |
| Fixed    | F1, F2, F3 (3) |
| Accepted | F4, F5 (2)     |

Po poprawkach: Prettier, lint (0 błędów), `astro check` (0 błędów), `npm test` (2549 pass) oraz e2e układu i przepływu kodowania i układu labiryntu liczbowego na projektach CI (83 pass) przechodzą.

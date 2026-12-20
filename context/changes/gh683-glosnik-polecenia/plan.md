# Głośnik czyta polecenie karty na ekranie — plan wdrożenia (GitHub 683)

## Overview

W widoku gry każdej z 10 kart na ekranie pojawia się przycisk z ikoną głośnika. Stuknięcie czyta polecenie bieżącej karty po polsku przez syntezę mowy przeglądarki (`speechSynthesis`), drugie stuknięcie przerywa. Powód: dziecko nie zawsze rozumie, co robić na planszy bez tekstu (GitHub 657 w „Kodowaniu”, GitHub 658 w „Od najmniejszego”), a widok gry nie może mieć tekstu do czytania (US-43).

## Current State Analysis

- Widok gry nie ma żadnego dźwięku ani polecenia. W `src` i `tests` nie ma `speechSynthesis` (research.md, „Powłoka widoku gry”).
- Wszystkie 10 kart używa `PlayShell` (`src/components/PlayShell.tsx`). W pionie górny rząd siatki ma tylko strzałkę wyjścia 44 px (`:196-203`). W poziomie strzałka jest `absolute` w lewym górnym rogu (`:198-199`), a lewy pas pod nią jest wolny: przy `controlsBeside` plansza ma `ml-12` (`:209`), w pozostałych kartach lewa kolumna `1fr` jest pusta (`:192`).
- Polecenie na kartce każda karta składa sama (research.md, tabela „Tekst polecenia na każdej karcie”). Trzy generatory łączą linie w komponencie: `MoneyGenerator.tsx:33`, `OddOneOutGenerator.tsx:30`, `SudokuGenerator.tsx:260`.
- Zdanie zależy od ustawień tylko w Kodowaniu (`codingInstruction`, `src/lib/coding/levels.ts:158-160`), Labiryncie liczbowym (`NUMBER_MAZE_LEVELS[].instruction`) i Zegarze (`CLOCK_MODES`, na ekranie tylko `polacz`).
- Wyjście z gry kończy się odmontowaniem `PlayShell`. Okienko „Gra trwa. Wyjść?” to stan `confirmOpen` (`PlayShell.tsx:88`). Nowa karta zmienia tylko klucz karty, który widzi `*Play.tsx` (np. `CodingPlay.tsx:76-82`).
- Polskie głosy podawane od razu przez Chrome („Google polski”) i Edge („Zofia/Marek Online (Natural)”) są sieciowe (`localService: false`). Lokalne to m.in. Apple „Zosia” i głosy Windows Paulina i Adam (research.md, „Synteza mowy w przeglądarkach”).
- AGENTS.md, Hard rules: „profiles and card settings are never sent anywhere”. PRD `prd.md:1133`: „Widok gry nie wysyła niczego poza urządzenie.”

## Desired End State

- W widoku gry każdej z 10 kart, gdy przeglądarka ma polski głos, obok strzałki wyjścia stoi przycisk głośnika 44 px: w pionie po jej prawej w górnym rzędzie, w poziomie pod nią w lewym pasie. Ma nazwę dla czytników ekranu i nie ma widocznego tekstu.
- Stuknięcie czyta polecenie bieżącej karty. W trakcie czytania ikona zmienia się z `Volume` na `Volume2`, a przycisk ma `aria-pressed="true"`. Drugie stuknięcie przerywa.
- Czytanie przerywa się także przy otwarciu „Gra trwa. Wyjść?”, przy wyjściu z gry i przy nowej karcie. Granie po planszy go nie przerywa. Gra nie czyta niczego sama.
- Głos: najpierw polski lokalny (`localService === true`), a gdy go nie ma, polski sieciowy. Bez polskiego głosu przycisku nie ma i nic się nie psuje.
- Nic nie jest zapisywane: ani w localStorage, ani w profilu. Wyjście z gry zostawia te same klucze pamięci przeglądarki (ryzyko 23 w test-plan.md).
- AGENTS.md i PRD opisują wyjątek: przeglądarka może wysłać stałe zdanie polecenia do swojej usługi głosu. Aplikacja nie przekazuje jej profilu, imienia ani innych danych.
- Układ gry na telefonie w pionie i w poziomie nie zmienia się poza miejscem na przycisk. Testy układu każdej karty sprawdzają, że przycisk jest w oknie i nie nachodzi na planszę, paletę, ✓ ani strzałkę.

Czytane zdania (decyzja planu 2026-12-20):

| Karta                          | Głośnik czyta                                                                           |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| Sudoku                         | z kartki: „Uzupełnij puste pola. Nic się nie powtarza w rzędzie, kolumnie i bloku.”     |
| Kto ma więcej                  | „Gdzie jest więcej pieniędzy? Wstaw znak: większe, mniejsze albo równe.”                |
| Który nie pasuje               | „Wybierz element, który nie pasuje do innych w rzędzie.”                                |
| Od najmniejszego               | „Ułóż obrazki od najmniejszego. Przeciągnij je palcem.”                                 |
| Sekwencje                      | z kartki: „Co pasuje w puste pole? Uzupełnij.”                                          |
| Cienie                         | z kartki: „Połącz każdy obrazek z jego cieniem.”                                        |
| Zegar (Połącz)                 | z kartki: „Połącz zegar z tą samą godziną.”                                             |
| Krzyżówka matematyczna         | z kartki: „Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół.”                      |
| Kodowanie, Zapisz              | z kartki: `codingInstruction(level, zapisz)` (Poziomy 1–3 i Poziom 4 mają różne zdania) |
| Kodowanie, Wykonaj             | „Poprowadź drogę zgodnie ze strzałkami.”                                                |
| Labirynt liczbowy, Poziomy 1–4 | „Prowadź palcem po liczbach: jeden, dwa, trzy i dalej, od startu do mety.”              |
| Labirynt liczbowy, Poziom 5    | „Licz co dwa: dwa, cztery, sześć i dalej, od startu do mety.”                           |
| Labirynt liczbowy, Poziom 6    | „Licz co pięć: pięć, dziesięć, piętnaście i dalej, od startu do mety.”                  |

### Key Discoveries:

- Wzór przycisku drugiego rzędu, który nie zabiera fokusu widokowi: „Cała plansza” (`src/components/MathCrosswordPlayBoard.tsx:279-302`, `onPointerDown` z `preventDefault`). `PlayExitButton` zatrzymuje Enter i spację (`src/components/PlayExitButton.tsx:15-19`), bo Enter w widoku gry to ✓ albo „Nowa …”.
- `useWideBoardAspect` (Kodowanie) mierzy kolumnę sterowania i jej rodzica (`src/hooks/useWideBoardAspect.ts:112-130`, komentarz `PlayShell.tsx:216-217`). Przycisk nie może trafić do kolumny `controls` ani dodać owijki, którą ten hook policzy.
- Wzór opakowania API przeglądarki: `useSyncExternalStore` w `src/hooks/useWalkReplay.ts:7-39`.
- Skrypt `test` w `package.json:12` wymienia pliki jawnie, a `src/lib/test-script.test.ts` pilnuje, że każdy `*.test.ts` jest na liście.
- `lucide-react` ma `Volume`, `Volume1`, `Volume2`, `VolumeX`, `VolumeOff` (`node_modules/lucide-react/dist/esm/icons/`).
- Testy układu każdej karty (`tests/e2e/<karta>-on-screen-layout.spec.ts`) już mierzą strzałkę „Wyjdź” względem planszy i narzędzi (np. `tests/e2e/sudoku-on-screen-layout.spec.ts:96-115`).

## What We're NOT Doing

- Nagrane głosy, zewnętrzna synteza i własne skrypty TTS.
- Czytanie samo przy otwarciu gry albo przy nowej karcie (tylko po stuknięciu).
- Przerwanie czytania przy dotyku planszy, palety albo ✓.
- Obejście przełącznika wyciszenia na iPhonie (`navigator.audioSession`): wyciszony telefon zostaje cichy, sprawdzamy to ręcznie.
- Wybór głosu, tempa albo głośności przez rodzica i zapamiętywanie czegokolwiek o głośniku.
- Czytanie ustawień z paska, tryb prowadzony, zmiany druku i zdań na kartce.
- Głośnik w Zegarze w trybach Odczytaj i Dorysuj (nie mają widoku gry).

## Implementation Approach

Mechanika powstaje raz, w powłoce: czysty moduł wyboru głosu w `src/lib/play/`, hook w `src/hooks/` i przycisk w `src/components/`. `PlayShell` dostaje opcjonalny prop `speech`; karta, która go nie poda, nie ma przycisku. Dzięki temu faza 1 włącza głośnik tylko w Kodowaniu, a faza 2 dopina pozostałe 9 kart bez zmian w mechanice. Zdanie każdej karty żyje w jej module `src/lib/<karta>/` obok zdania z kartki. Jeśli karta nie ma osobnego zdania ekranowego, funkcja zwraca to samo źródło, które czyta kartka, więc nie powstaje druga kopia tekstu.

## Critical Implementation Details

- **Gest na iOS.** `speechSynthesis.speak()` musi być wywołane synchronicznie w obsłudze stuknięcia: bez `await`, timera ani efektu po drodze, inaczej iOS po cichu pominie mowę. Utterance trzymamy w `ref` do końca czytania, bo bez referencji przeglądarka może ją zebrać i zgubić `onend`. `cancel()` przed `speak()` wołamy tylko wtedy, gdy coś jeszcze mówi, bo `cancel()` i od razu `speak()` dawały na iOS ciszę.
- **Lista głosów przychodzi z opóźnieniem.** Chrome może przy pierwszym `getVoices()` zwrócić `[]`, a Safari nie zawsze wysyła `voiceschanged`. Hook czyta listę od razu, przy `voiceschanged` i kilka razy w ciągu pierwszych ok. 3 s. Przycisk pojawia się, gdy głos się znajdzie.
- **Stan „czyta”.** `onend` nie zawsze przychodzi, a `speaking` nie jest pewne. Stan przycisku wraca do spoczynku przy `onend`, `onerror`, `cancel` albo po limicie czasu liczonym z długości zdania.
- **Enter i fokus.** Przycisk zatrzymuje Enter i spację w `onKeyDown` (jak `PlayExitButton`) i robi `preventDefault` w `onPointerDown` (jak „Cała plansza”), żeby fokus został w widoku, a Enter dalej sprawdzał planszę.

## Faza 1: Wspólny głośnik i Kodowanie

### Overview

Mechanika głośnika w powłoce gry, włączona w „Kodowaniu” (Zapisz i Wykonaj, Poziomy 1–4), razem z wyjątkiem prywatności w zasadach i testami.

### Changes Required:

#### 1. Wybór polskiego głosu

**File**: `src/lib/play/speech-voice.ts` (nowy), `src/lib/play/speech-voice.test.ts` (nowy), `package.json` (skrypt `test`)

**Intent**: Czysta funkcja wybiera głos do czytania z listy głosów przeglądarki: najpierw polski lokalny, potem polski sieciowy, a bez polskiego żaden. Moduł jest bez DOM, więc da się go przetestować w `node --test`.

**Contract**: `pickPolishVoice(voices: readonly VoiceLike[]): VoiceLike | null`. `VoiceLike` to `{ lang: string; localService: boolean; name: string; voiceURI: string }`. Polski głos: `lang` po zamianie `_` na `-` i małych literach zaczyna się od `pl`. Najpierw głos z `localService === true`, potem pierwszy polski z `localService === false`. Przy kilku lokalnych bierze pierwszy z listy. Test sprawdza: pustą listę, brak polskiego, sam sieciowy, lokalny przed sieciowym niezależnie od kolejności, `pl_PL` i `PL-pl`. Do `test-script` dopisany nowy plik.

#### 2. Hook syntezy mowy

**File**: `src/hooks/useInstructionSpeech.ts` (nowy)

**Intent**: Opakowuje `window.speechSynthesis`: śledzi listę głosów, mówi, czy jest polski głos, czyta zdanie i je przerywa. Niczego nie zapisuje.

**Contract**: `useInstructionSpeech(): { available: boolean; speaking: boolean; speak(text: string): void; stop(): void }`. `available` jest `false`, gdy nie ma `window.speechSynthesis` albo `pickPolishVoice` zwraca `null` (migawka serwera też `false`). `speak` ustawia `voice` i `lang` wybranego głosu i działa synchronicznie (zob. Critical Implementation Details). `stop` woła `cancel()` i zeruje `speaking`. Odmontowanie woła `stop`. Wzór subskrypcji: `useSyncExternalStore` jak `useWalkReplay.ts`.

#### 3. Przycisk głośnika

**File**: `src/components/PlaySpeakButton.tsx` (nowy)

**Intent**: Okrągły przycisk 44 px obok strzałki wyjścia. Stuknięcie czyta albo przerywa. W trakcie czytania inna ikona i `aria-pressed`.

**Contract**: props `{ text: string; speaking: boolean; onToggle(): void }`. `aria-label="Przeczytaj polecenie"`, `aria-pressed={speaking}`, `size-11`, kolory jak `PlayExitButton` (`text-muted-foreground hover:text-foreground`), ikony `Volume` (spoczynek) i `Volume2` (czyta) z `aria-hidden`. `onKeyDown` zatrzymuje Enter i spację, `onPointerDown` robi `preventDefault`. Kolory z tokenów `global.css`, klasy przez `cn()`.

#### 4. Powłoka widoku gry

**File**: `src/components/PlayShell.tsx`

**Intent**: Powłoka przyjmuje opcjonalne polecenie karty, pokazuje przycisk przy strzałce, gdy jest polski głos, i przerywa czytanie przy okienku wyjścia, wyjściu i nowej karcie.

**Contract**: nowy prop `speech?: { text: string; key: string }` (`key` to klucz karty, np. `codingKey(card)`). Bez `speech` albo przy `available === false` przycisku nie ma, a DOM jest jak dziś. Owijka strzałki (`:196-203`) mieści oba przyciski: w pionie obok siebie w górnym rzędzie (wysokość rzędu zostaje 44 px), w poziomie jeden pod drugim w lewym pasie (`absolute`, bez wpływu na siatkę). Przycisk nie trafia do kolumny `controls` (`:218-232`). `stop()` przy: `confirmOpen` → `true`, zmianie `speech.key` albo `speech.text`, odmontowaniu i `leave()`. Wspólny opis zachowania trafia do komentarza nad propem.

#### 5. Kodowanie

**File**: `src/lib/coding/levels.ts`, `src/components/CodingPlay.tsx`

**Intent**: Kodowanie podaje powłoce swoje zdanie: w Zapisz to samo co na kartce, w Wykonaj zdanie ekranowe.

**Contract**: `codingScreenInstruction(level: CodingLevel, mode: CodingMode): string`. Dla `zapisz` zwraca `codingInstruction(level, mode)`, dla `wykonaj` „Poprowadź drogę zgodnie ze strzałkami.”. Zdanie ekranowe Wykonaj jako pole `screenInstruction` trybu w `CODING_MODES`, obok `instruction`. `CodingPlay` przekazuje `speech={{ text, key: cardKey }}`. Test w `src/lib/coding/levels.test.ts`: Zapisz Poziom 1 i Poziom 4 równe zdaniom z kartki, Wykonaj równe zdaniu ekranowemu.

#### 6. Wyjątek prywatności w zasadach

**File**: `AGENTS.md` (Hard rules), `context/foundation/prd.md` (NFR prywatności, `:1132-1133`)

**Intent**: Zasady mówią prawdę od pierwszego wdrożenia: obok wyjątku Cloudflare Web Analytics dochodzi wyjątek syntezy mowy.

**Contract**: Jedno zdanie w Hard rules AGENTS.md i przepisane zdanie NFR w PRD. Treść: głośnik widoku gry czyta stałe zdanie polecenia przez syntezę mowy przeglądarki; przy głosie sieciowym (gdy urządzenie nie ma lokalnego polskiego) przeglądarka wysyła to zdanie do swojej usługi głosu, a zdanie może zdradzić poziom i tryb karty; aplikacja nie przekazuje profilu, imienia ani innych ustawień. W PRD przepisujemy regułę, nie dopisujemy akapitu z datą; odnośnik „(decyzja 2026-12-20, GitHub 683)”.

#### 7. Testy e2e

**File**: `tests/e2e/play-speaker.spec.ts` (nowy), `tests/e2e/coding-on-screen-layout.spec.ts`

**Intent**: Przebieg głośnika na atrapie syntezy mowy oraz układ Kodowania z przyciskiem.

**Contract**: Atrapa w `page.addInitScript` podmienia `window.speechSynthesis` (`Object.defineProperty`, `configurable: true`): `getVoices()` zwraca listę ze scenariusza testu, `speak` zapisuje tekst w tablicy na `window` i trzyma stan „mówi” do `cancel` albo do wywołania `onend` przez test, `cancel` jest liczony. Scenariusze w Kodowaniu: (a) polski głos lokalny → przycisk jest, stuknięcie czyta zdanie trybu, `aria-pressed="true"`, drugie stuknięcie woła `cancel`; (b) pusta lista głosów → przycisku nie ma; (c) tylko głos sieciowy → przycisk jest; (d) „Gra trwa. Wyjść?” przerywa czytanie; (e) nowa karta przerywa czytanie; (f) Enter przy fokusie na widoku nadal sprawdza planszę po użyciu głośnika; (g) wyjście z gry nie zmienia kluczy localStorage. Plik zaczyna się od `// Provenance: gh683-glosnik-polecenia`. W teście układu Kodowania (z atrapą głosu) przycisk „Przeczytaj polecenie” jest w oknie i nie nachodzi na kratkę, pola, narzędzia, ✓ ani strzałkę, we wszystkich projektach i na `phone-360` w poziomie.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe przechodzą: `npm test`
- Lint bez błędów: `npm run lint`
- Reguły zależności bez błędów: `npm run depcruise`
- Typy: `npx astro check`
- Build: `npm run build`
- E2E głośnika i układu Kodowania przechodzą: `npx playwright test tests/e2e/play-speaker.spec.ts tests/e2e/coding-on-screen-layout.spec.ts tests/e2e/coding-on-screen.spec.ts`

#### Manual Verification:

- iPhone Safari: Kodowanie Zapisz i Wykonaj, stuknięcie czyta głosem polskim, drugie przerywa; przy włączonym przełączniku wyciszenia zachowanie zanotowane w `reviews/manual-speaker.md`
- Windows Chrome i Edge: przycisk jest; zanotowane, który głos czyta (lokalny czy sieciowy)
- Telefon w pionie i w poziomie: przycisk obok strzałki, plansza Kodowania tej samej wielkości co przed zmianą

**Implementation Note**: Po fazie i zielonej automatyce czekamy na potwierdzenie testów ręcznych, potem `/10x-impl-review` i PR fazy.

---

## Faza 2: Pozostałe 9 kart

### Overview

Sudoku, Kto ma więcej, Który nie pasuje, Od najmniejszego, Sekwencje, Cienie, Zegar (Połącz), Krzyżówka matematyczna i Labirynt liczbowy podają powłoce swoje zdanie. Zdania wspólne z kartką mają jedno źródło.

### Changes Required:

#### 1. Zdania kart z jednego źródła

**File**: `src/lib/sudoku/sheet.ts`, `src/lib/money/sheet.ts`, `src/lib/odd-one-out/sheet.ts` oraz `src/components/SudokuGenerator.tsx`, `MoneyGenerator.tsx`, `OddOneOutGenerator.tsx`

**Intent**: Łączenie linii polecenia (`join(" ")`) przechodzi z generatorów do `sheet.ts`, żeby dymek na kartce i głośnik czytały to samo zdanie.

**Contract**: w każdym z trzech `*_SHEET` pole `instructionText` (połączone `instructionLines`). Generatory używają go zamiast własnej stałej `INSTRUCTION_TEXT`. Wygląd kartki bez zmian (`character-speaks.spec.ts` i `plain-instruction-cards.test.ts` dalej zielone).

#### 2. Zdania ekranowe

**File**: `src/lib/money/sheet.ts`, `src/lib/odd-one-out/sheet.ts`, `src/lib/size-order/sheet.ts`, `src/lib/number-maze/levels.ts`

**Intent**: Cztery karty dostają zdanie ekranowe obok zdania z kartki, w brzmieniu z tabeli w „Desired End State”.

**Contract**: pole `screenInstruction` w `MONEY_SHEET`, `ODD_ONE_OUT_SHEET`, `SIZE_ORDER_SHEET` i na każdym poziomie `NUMBER_MAZE_LEVELS` (Poziomy 1–4 wspólna stała obok `BY_ONE`).

#### 3. Widoki gry

**File**: `SudokuPlay.tsx`, `MoneyPlay.tsx`, `OddOneOutPlay.tsx`, `SizeOrderPlay.tsx`, `SequencePlay.tsx`, `ShadowsPlay.tsx`, `ClockPlay.tsx`, `MathCrosswordPlay.tsx`, `NumberMazePlay.tsx` (w `src/components/`)

**Intent**: Każdy widok podaje `speech={{ text, key }}` z kluczem karty, którego już używa do wykrycia nowej karty.

**Contract**: `text`: zdanie ekranowe, jeśli karta je ma, inaczej zdanie z kartki z `src/lib/<karta>/` (Zegar: `clockModeById("polacz").instruction`). `key`: istniejący klucz karty widoku (`shownKey`/`cardKey`). Żadnych zmian w planszach i paletach.

#### 4. Test zdań wszystkich kart

**File**: `src/lib/play/screen-instructions.test.ts` (nowy), `package.json` (skrypt `test`)

**Intent**: Jeden test pilnuje zdań głośnika 10 kart.

**Contract**: dla każdej karty i każdego wariantu (poziom, tryb): zdanie niepuste, kończy się `.` albo `?`, nie ma `<`, `>`, `=`, `…` ani cyfr; karty bez zdania ekranowego czytają dokładnie zdanie z kartki (to samo pole); zdania ekranowe równe tym z tabeli planu. Test importuje tylko `sheet.ts` / `levels.ts`, nie `generate.ts`.

#### 5. E2E i układ

**File**: `tests/e2e/play-speaker.spec.ts`, `tests/e2e/<karta>-on-screen-layout.spec.ts` (9 plików)

**Intent**: Głośnik jest i czyta właściwe zdanie w każdej karcie, a układ każdej karty zostaje bez nachodzenia.

**Contract**: `play-speaker.spec.ts` dostaje pętlę po 9 kartach: przycisk jest przy polskim głosie, stuknięcie czyta zdanie z tabeli planu (Labirynt liczbowy na Poziomie 1 i 5), przy pustej liście głosów przycisku nie ma. Każdy test układu z atrapą głosu sprawdza przycisk tak jak strzałkę: w oknie, nie nachodzi na planszę, narzędzia, ✓ ani strzałkę, także na `phone-360` w poziomie. Szczególnie Sekwencje (`controlsBeside`, paleta do `100dvh - 104px`) i Krzyżówka (przybliżenie planszy nie resetuje się po stuknięciu głośnika).

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe przechodzą: `npm test`
- Lint, reguły zależności i typy bez błędów: `npm run lint`, `npm run depcruise`, `npx astro check`
- Build: `npm run build`
- E2E głośnika, układu i przebiegu wszystkich 10 kart przechodzą: `npx playwright test tests/e2e/play-speaker.spec.ts tests/e2e/*-on-screen-layout.spec.ts tests/e2e/*-on-screen.spec.ts`
- Dymek na kartce bez zmian: `npx playwright test tests/e2e/character-speaks.spec.ts`

#### Manual Verification:

- iPhone Safari, Chrome i Brave: każda z 10 kart czyta swoje zdanie; wynik zanotowany w `reviews/manual-speaker.md`
- Android Chrome: każda z 10 kart czyta swoje zdanie
- Windows Chrome i Edge: przycisk jest we wszystkich kartach
- Telefon w poziomie: Sekwencje i Kodowanie Poziom 4 bez nachodzenia przycisku na paletę

**Implementation Note**: Po fazie i zielonej automatyce czekamy na potwierdzenie testów ręcznych, potem `/10x-impl-review` i PR fazy.

---

## Faza 3: PRD, słownik i plan testów

### Overview

Dokumenty opisują głośnik jako regułę w mocy, a Open Questions 26 jest zamknięte.

### Changes Required:

#### 1. PRD

**File**: `context/foundation/prd.md`, `context/foundation/prd-index.md`

**Intent**: Przepisane zasady widoku gry i zamknięte pytanie o głos.

**Contract**: US-43 (`:775`) i wspólne zasady kart na ekranie (`:1644`): widok gry nie ma tekstu do czytania, a polecenie można usłyszeć z głośnika obok strzałki (tylko po stuknięciu, z polskim głosem, przerywane przy wyjściu, okienku i nowej karcie, niczego nie zapisuje). Tabela zdań głośnika w BL „Karty na ekranie”. Open Questions 26 przekreślone z odnośnikiem „(decyzja 2026-12-20, GitHub 683)”. W `prd-index.md` „Zasady”: jedna linia o głośniku; „Pozostałe sekcje”: 26 zniknie z listy otwartych.

#### 2. Słownik, roadmapa, plan testów

**File**: `context/domain/glossary.md`, `context/foundation/roadmap.md`, `context/foundation/test-plan.md`, `.github/PULL_REQUEST_TEMPLATE/release.md`

**Intent**: Nowe terminy w języku domeny, roadmapa bez otwartej pozycji, ryzyko głośnika w planie testów i krok na liście wydania.

**Contract**: słownik, „Karty na ekranie”: „Głośnik” (`PlaySpeakButton`, `useInstructionSpeech`, `pickPolishVoice`; nie: „lektor”, „TTS” w UI) i „Zdanie ekranowe” (`screenInstruction`, `codingScreenInstruction`; nie: „podpowiedź”). Roadmapa `:323` (pozycja 5) oznaczona jako zrobiona z odnośnikiem do GitHub 683. `test-plan.md`: ryzyko głośnika (brak polskiego głosu, wybór lokalny/sieciowy, przerwanie, układ) z odpowiedzią „atrapa w e2e, iOS ręcznie”. Lista wydania: krok „głośnik czyta polecenie na iPhonie i Androidzie”.

### Success Criteria:

#### Automated Verification:

- Formatowanie dokumentów: `npx prettier --check context/foundation/prd.md context/foundation/prd-index.md context/domain/glossary.md context/foundation/roadmap.md context/foundation/test-plan.md`

#### Manual Verification:

- Brzmienie przepisanych zasad US-43 i wspólnych zasad kart na ekranie potwierdzone przed merge

**Implementation Note**: Po fazie `/10x-impl-review` i PR fazy. Przy zmianie samych plików w `context/` CI pomija `ci`, `smoke` i `e2e`.

---

## Testing Strategy

### Unit Tests:

- `pickPolishVoice`: pusta lista, brak polskiego, lokalny przed sieciowym w obu kolejnościach, sam sieciowy, warianty zapisu `lang`.
- Zdania głośnika 10 kart we wszystkich wariantach: brak symboli i cyfr, jedno źródło z kartką tam, gdzie nie ma zdania ekranowego.

### Integration Tests:

- `play-speaker.spec.ts` na atrapie `speechSynthesis`: jest, nie ma, przerwanie drugim stuknięciem, okienkiem i nową kartą, Enter po głośniku, brak nowych kluczy pamięci.
- Testy układu 10 kart z przyciskiem, na `chromium`, `phone-360` (też w poziomie), `pixel-7` i `tablet-768`.

### Manual Testing Steps:

1. iPhone Safari: otwórz Kodowanie na ekranie, stuknij głośnik, sprawdź polski głos; stuknij drugi raz w trakcie, mowa milknie.
2. iPhone Safari z włączonym przełącznikiem wyciszenia: zanotuj, czy słychać mowę.
3. iPhone Chrome i Brave: to samo co krok 1; zanotuj, czy przycisk jest.
4. Android Chrome: każda karta czyta swoje zdanie.
5. Windows Chrome i Edge: zanotuj, czy czyta głos lokalny (Paulina, Adam) czy sieciowy.
6. W trakcie czytania stuknij strzałkę przy wypełnionej planszy: okienko „Gra trwa. Wyjść?” otwiera się, mowa milknie.

## Performance Considerations

Brak istotnych: zdania mają kilkanaście słów, hook czyta listę głosów kilka razy w ciągu pierwszych sekund, a potem tylko przy `voiceschanged`.

## Migration Notes

Brak danych do migracji: głośnik niczego nie zapisuje.

## References

- Research: `context/changes/gh683-glosnik-polecenia/research.md`
- Issue: GitHub 683
- Wzór przycisku drugiego rzędu: `src/components/MathCrosswordPlayBoard.tsx:279-302`
- Wzór opakowania API przeglądarki: `src/hooks/useWalkReplay.ts:7-39`
- Powłoka widoku gry: `src/components/PlayShell.tsx:88-232`
- Polecenie Kodowania: `src/lib/coding/levels.ts:130-160`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Wspólny głośnik i Kodowanie

#### Automated

- [x] 1.1 Testy jednostkowe przechodzą: `npm test` — 7eb06092
- [x] 1.2 Lint bez błędów: `npm run lint` — 7eb06092
- [x] 1.3 Reguły zależności bez błędów: `npm run depcruise` — 7eb06092
- [x] 1.4 Typy: `npx astro check` — 7eb06092
- [x] 1.5 Build: `npm run build` — 7eb06092
- [x] 1.6 E2E głośnika i układu Kodowania przechodzą — 7eb06092

#### Manual

- [x] 1.7 iPhone Safari: Kodowanie czyta i przerywa; wyciszenie zanotowane
- [x] 1.8 Windows Chrome i Edge: przycisk jest; zanotowany głos
- [x] 1.9 Telefon w pionie i poziomie: przycisk obok strzałki, plansza bez zmian

### Phase 2: Pozostałe 9 kart

#### Automated

- [x] 2.1 Testy jednostkowe przechodzą: `npm test` — 92a99b12
- [x] 2.2 Lint, reguły zależności i typy bez błędów — 92a99b12
- [x] 2.3 Build: `npm run build` — 92a99b12
- [x] 2.4 E2E głośnika, układu i przebiegu wszystkich 10 kart przechodzą — 92a99b12
- [x] 2.5 Dymek na kartce bez zmian — 92a99b12

#### Manual

- [x] 2.6 iPhone Safari, Chrome i Brave: każda z 10 kart czyta swoje zdanie
- [x] 2.7 Android Chrome: każda z 10 kart czyta swoje zdanie
- [x] 2.8 Windows Chrome i Edge: przycisk jest we wszystkich kartach
- [x] 2.9 Telefon w poziomie: Sekwencje i Kodowanie Poziom 4 bez nachodzenia

### Phase 3: PRD, słownik i plan testów

#### Automated

- [x] 3.1 Formatowanie dokumentów — 114de251

#### Manual

- [x] 3.2 Brzmienie przepisanych zasad potwierdzone przed merge

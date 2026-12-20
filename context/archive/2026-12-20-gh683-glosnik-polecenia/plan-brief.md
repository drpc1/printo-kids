# Głośnik czyta polecenie karty na ekranie — Plan Brief

> Full plan: `context/changes/gh683-glosnik-polecenia/plan.md`
> Research: `context/changes/gh683-glosnik-polecenia/research.md`

## What & Why

W widoku gry każdej z 10 kart na ekranie dochodzi przycisk z ikoną głośnika, który po stuknięciu czyta po polsku polecenie bieżącej karty przez syntezę mowy przeglądarki. Dziecko nie zawsze wie, co robić na planszy bez tekstu (GitHub 657, 658), a widok gry nie może mieć tekstu do czytania (US-43).

## Starting Point

Widok gry nie ma dźwięku ani polecenia. Wszystkie 10 kart używa jednej powłoki `PlayShell`, w której obok strzałki wyjścia jest wolne miejsce w obu orientacjach. Polecenie na kartce każda karta składa sama; od ustawień zależy tylko w Kodowaniu, Labiryncie liczbowym i Zegarze.

## Desired End State

Przy polskim głosie przeglądarki obok strzałki stoi przycisk 44 px: stuknięcie czyta polecenie, w trakcie czytania inna ikona i `aria-pressed`, drugie stuknięcie przerywa. Czytanie milknie też przy „Gra trwa. Wyjść?”, wyjściu i nowej karcie. Bez polskiego głosu przycisku nie ma. Nic nie jest zapisywane, a zasady prywatności opisują wyjątek głosu sieciowego.

## Key Decisions Made

| Decision          | Choice                                                                                                                       | Why (1 sentence)                                                                                 | Source   |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | -------- |
| Głos              | Najpierw polski lokalny, potem polski sieciowy                                                                               | Przycisk ma działać także w Chrome i Edge bez lokalnego polskiego głosu systemu.                 | Plan     |
| Prywatność        | Wyjątek opisany w AGENTS.md i PRD (jak Cloudflare)                                                                           | Przy głosie sieciowym przeglądarka wysyła stałe zdanie, które może zdradzić poziom i tryb karty. | Plan     |
| Treść             | Zdanie z kartki; zdanie ekranowe dla Kto ma więcej, Który nie pasuje, Od najmniejszego, Kodowanie Wykonaj, Labirynt liczbowy | Dziecko słyszy czynność na ekranie, a symbole i cyfry nie psują wymowy.                          | Plan     |
| Przerwanie        | Drugie stuknięcie, „Gra trwa. Wyjść?”, wyjście, nowa karta; granie nie przerywa                                              | Dziecko może słuchać i od razu działać; głos nie mówi nad okienkiem dla rodzica.                 | Plan     |
| Miejsce           | Przy strzałce: w pionie obok, w poziomie pod nią                                                                             | Lewy pas jest wolny we wszystkich kartach, więc plansza i palety się nie zmieniają.              | Research |
| Wygląd w trakcie  | Ikona `Volume` → `Volume2`, `aria-pressed`                                                                                   | Widać, że drugie stuknięcie przerwie.                                                            | Plan     |
| Start             | Tylko po stuknięciu                                                                                                          | Zgodne z issue; iOS i tak wymaga gestu.                                                          | Plan     |
| Wyciszenie iPhone | Nic nie obchodzimy, test ręczny                                                                                              | Obejścia są niepotwierdzone, a wyciszony telefon ma zostać cichy.                                | Plan     |
| Fazy              | Powłoka + Kodowanie, potem 9 kart, potem dokumenty                                                                           | Mechanika sprawdzona na jednej karcie przed dziesięcioma.                                        | Plan     |
| Testy CI          | Atrapa `speechSynthesis` w `addInitScript`                                                                                   | Headless Chromium w CI nie ma głosów.                                                            | Research |

## Scope

**In scope:**

- Moduł wyboru głosu, hook syntezy mowy, przycisk głośnika i prop `speech` w `PlayShell`
- Zdania głośnika 10 kart z jednym źródłem z kartką i pięcioma zdaniami ekranowymi
- E2E na atrapie i testy układu 10 kart z przyciskiem
- AGENTS.md, PRD (NFR, US-43, zasady kart na ekranie, OQ 26), słownik, roadmapa, test-plan, lista wydania

**Out of scope:**

- Nagrane głosy, zewnętrzna synteza, wybór głosu lub tempa, zapamiętywanie czegokolwiek
- Czytanie samo, przerwanie dotykiem planszy, obejście przełącznika wyciszenia
- Zmiany druku i zdań na kartce, Zegar Odczytaj i Dorysuj

## Architecture / Approach

`pickPolishVoice` (czysty, `src/lib/play/speech-voice.ts`) → `useInstructionSpeech` (hook, `useSyncExternalStore`, `speak`/`stop`) → `PlaySpeakButton` w owijce strzałki `PlayShell`. Karta podaje `speech={{ text, key }}`; zmiana `key` albo `text`, otwarcie okienka wyjścia i odmontowanie wołają `stop`. Zdanie każdej karty żyje w `src/lib/<karta>/` obok zdania z kartki.

## Phases at a Glance

| Phase                          | What it delivers                                                    | Key risk                                                                 |
| ------------------------------ | ------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1. Wspólny głośnik i Kodowanie | Głośnik w Kodowaniu, wyjątek prywatności w zasadach, e2e na atrapie | Mowa na iOS (gest, wyciszenie, brak `onend`) sprawdzalna tylko ręcznie   |
| 2. Pozostałe 9 kart            | Głośnik we wszystkich kartach, zdania ekranowe, układ 10 kart       | Nachodzenie w poziomie na niskim telefonie (Sekwencje, Kodowanie Poz. 4) |
| 3. PRD, słownik i plan testów  | Zasady w mocy, OQ 26 zamknięte                                      | Brzmienie przepisanych zasad US-43                                       |

**Prerequisites:** gałąź z `main`, commit folderu zmiany; iPhone, Android i Windows do testów ręcznych.
**Estimated effort:** ok. 3 sesje (faza 1 największa), 3 PR z `/10x-impl-review` przed każdym.

## Open Risks & Assumptions

- `localService` to deklaracja przeglądarki; głos oznaczony jako lokalny może w praktyce działać inaczej.
- Brave w trybie ścisłym zwraca pustą listę głosów, więc przycisk się nie pokaże; w trybie standardowym dochodzi fałszywy alias głosu.
- Nie wiadomo, czy polskie głosy Windows są widoczne w każdej przeglądarce i czy „Zosia” jest domyślnie na iOS.

## Success Criteria (Summary)

- Dziecko stuka głośnik w każdej z 10 kart i słyszy po polsku, co ma zrobić na ekranie; drugie stuknięcie przerywa.
- Bez polskiego głosu widok wygląda i działa jak dziś.
- Układ gry na telefonie się nie zmienia, a gra niczego nie zapisuje.

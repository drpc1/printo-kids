# Stryker: gra na ekranie, część druga (S-71)

Kodowanie na ekranie (`on-screen-coding`) wejdzie po S-68, bo tej karty na ekranie jeszcze nie ma.

## Zegar, Połącz (`connect-play/play.ts`, `line-hit.ts`, `clock/play.ts`)

Powtórzenie: `npm run mutate:on-screen-clock` (config `stryker/on-screen-clock.config.json`, testy `src/lib/clock/play.test.ts`, `src/lib/shadows/play.test.ts`, `src/lib/connect-play/line-hit.test.ts`; ok. 6 min). Wspólna logika kreski (`connect-play/play.ts`) nie ma własnego testu, kryją ją testy Zegara i Cieni, dlatego zakres uruchamia oba pliki.

| Przebieg                | Wynik  | Ubite | Ocalałe |
| ----------------------- | ------ | ----- | ------- |
| 1 (2026-12-15)          | 96,04% | 267   | 11      |
| 2 (po 3 nowych testach) | 98,20% | 273   | 5       |

Przebieg 2 policzony z przebiegu zawężonego do `line-hit.ts` (`--mutate "src/lib/connect-play/line-hit.ts"`: 39 z 39 ubitych, było 33 z 39); `play.ts` obu plików nie zmieniał się.

Dopisane testy (`src/lib/connect-play/line-hit.test.ts`): dotyk dokładnie na promieniu nadal trafia w kreskę, stroma kreska przy kolumnie obrazków poza x 0 jest trafiana na całej długości (dotyk w środku i bliżej początku, nie w dalszej części), kreska o zerowej długości jest trafiana dotykiem przy kropce.

Ocalałe 5, przejrzane pojedynczo, bez asercji (nie dają błędu widocznego dla dziecka):

- `clock/play.ts:24` (treść błędu `startPlay` poza Połącz): komunikat to wyjątek programisty, UI nigdy nie startuje gry poza Połącz.
- `connect-play/play.ts:64` (`a !== null` w `sameDot`): `selected` jest w tym miejscu zawsze niepuste (równoważny).
- `connect-play/play.ts:87` (dwa mutanty, wczesny powrót w `setLink`, gdy kreska już tam jest): zaznaczona kropka nie ma kreski, więc taka sama kreska nie powstaje z gry (równoważne).
- `connect-play/play.ts:91` (`to === null ? -1 : indexOf`): przy zdejmowaniu kreski `indexOf(null)` w kopii nie znajduje już innego pustego pola z `wrong` (po sprawdzeniu każde pole ma kreskę, a zdejmuje się po jednej), więc wynik taki sam (równoważny).

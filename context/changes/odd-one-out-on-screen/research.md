# Research: „Który nie pasuje” na ekranie (S-62)

Pytanie: co istnieje i co trzeba dołożyć, żeby dziecko rozwiązało kartę „Który nie pasuje” w widoku gry (US-45, FR-055). Wzór: `context/archive/2026-12-02-compare-on-screen/` (S-61). Stan: `origin/main` c02cfd01, PRD v8 i S-62 w roadmapie są w drzewie.

## Co jest gotowe (obserwacje)

- Powłoka widoku gry jest wydzielona: `src/components/PlayShell.tsx` (historia, okienko „Gra trwa. Wyjść?”, pochwała, „Nowa …”, układ `play-wide`), `PlayControls.tsx` (`RoundButton`, `PaletteButton`), `PlayPraise.tsx`, `PlayLeaveDialog.tsx`. Powłoka przyjmuje `board`, `boardAspect`, `controls`, `action`, `onGameKey`; `controls` może być `null` (patrz gałąź `closed` w `MoneyPlay.tsx`).
- Wzorzec integracji: `MoneyGenerator.tsx:50,159-162,185-196` (`playing`, `onPlay`/`playDisabled` do `CardPage`, `MoneyPlay` z kartą z `view.verified`, `onNewCard={handleGenerate}`). `OddOneOutGenerator.tsx` tego jeszcze nie ma.
- Reguły jako czyste funkcje na niezmiennym stanie: `src/lib/money/play.ts` (`startPlay`, `tapRow`, `canCheck`, `checkPlay`, `playInProgress`, `pressKey`), testy `play.test.ts`.
- `WrongRowMark.tsx` jest ogólny (x, y, width, height w jednostkach planszy): przerywany obrys w kolorze akcentu; nadaje się do złych rzędów bez zmian.
- Odpowiedź karty jest w danych: `OddRow.answer` = indeks obrazka (`src/lib/odd-one-out/rules.ts:34-39`); jedna odpowiedź w rzędzie gwarantuje generator (US-25), więc sprawdzenie to porównanie indeksów, bez solvera.
- Rysowanie obrazka: `OddOneOutPicture.tsx` (`item`, środek, `slot`, `scale`, `colors`); skala małego z `oddOneOutLevelById(card.levelId).smallRatio`. `card.colors` jest zapisane w samej karcie, więc widok gry nie potrzebuje ustawienia z paska (zmiana koloru układa nową kartę, `applySettings`).
- Układ: `layoutOddOneOutSheet` liczy rzędy pod paskiem polecenia na stronie A4; widok gry potrzebuje własnego, prostszego układu: `rowCount × itemCount` kwadratowych pól, bez paska polecenia (rzędy 4–6, obrazków 4–6 wg poziomu: `levels.ts`).
- Opis karty w „Jak to działa”: `src/lib/cards.ts:75-82` (`niepasuje`); wzór zdania o ekranie w wierszu `pieniadze` (`cards.ts` ~72).
- Słownik: `context/domain/glossary.md` „Karty na ekranie” (wpisy: widok gry, powłoka, zły rząd); trzeba dopisać wybór obrazka i obwódkę.

## Różnice względem S-61

1. Brak palety i znaków: wybór to stuknięcie w sam obrazek. `controls = null`; `action` to ✓.
2. Stan: `picks[row] : number | null`, najwyżej jeden w rzędzie; stuknięcie innego przenosi, tego samego zdejmuje. Brak „stempla” i „zaznaczonego rzędu”.
3. Klawiatura: kursor (rząd, obrazek): strzałki, 1–6 wybiera obrazek w rzędzie kursora, Backspace zdejmuje, Enter sprawdza (`GAME_KEYS` pokrywa strzałki, Backspace, Enter; cyfry obsługuje karta).
4. Pole stuknięcia ≥ 56 px obejmuje cały obrazek (PRD US-45). Najciaśniej: poziom trudny, 6 rzędów × 6 obrazków; telefon 360 px w pionie: (360−12)/6 = 58 px na pole; w poziomie `phone-360` (wys. 360 px): (360−12)/6 = 58 px na rząd, więc rzędy muszą stać bez odstępów (Ryzyko; do zmierzenia w e2e układu jak `money-on-screen-layout.spec.ts`).
5. Wygląd wybranego: gruba obwódka w kolorze akcentu (`var(--primary)`) wokół obrazka, jak zakreślenie na papierze; zły rząd: `WrongRowMark`.

## Rozstrzygnięcia z PRD (nie do ponownego otwierania)

- Zły wynik: obwódka złych rzędów bez dobrej odpowiedzi (wariant startowy, OQ 23 czeka na test z dzieckiem).
- Kolory z paska układają nową kartę jak dotąd (US-26); karta w grze to ta ze strony.
- Bez „Pokaż rozwiązanie”, bez tekstu poza okienkiem wyjścia, bez zapisu, bez tagu „Interaktywna” i `onScreen` (S-66), bez Strykera (S-59).

## Luki

- Czy 58 px na rząd w poziomie na `phone-360` realnie starcza po odjęciu ramek: sprawdzi e2e układu. Jeśli nie, pole stuknięcia może wyjść poza narysowany obrazek (cały slot), a rysunek się zmniejszyć.
- Obrazki rastrowe z „Cieni” w wierszu kategorii: wczytanie przez `PictureInField` (już używane na karcie), bez nowych skryptów.

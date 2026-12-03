---
change_id: compare-on-screen
researched: 2026-12-02
---

# Research: „Kto ma więcej” na ekranie (S-61)

Pytanie: co z sudoku na ekranie (S-56) da się użyć wprost, co trzeba wydzielić z `SudokuPlay`, i jak karta „Kto ma więcej” wchodzi do widoku gry. Źródła: kod w tym worktree (stan po PR 537), PRD v8 (US-44, FR-054, „Karty na ekranie”), roadmapa S-61.

## Co robi sudoku dziś (zaobserwowane)

- `src/components/SudokuPlay.tsx` (450 linii) miesza dwie rzeczy: (a) powłokę gry niezależną od karty, (b) rzeczy sudoku (paleta symboli, plansza, klawisze cyfr).
  - Powłoka: portal radix `Dialog` na cały ekran, układ siatki `grid-rows-[auto_minmax(0,1fr)_auto]` / wariant `play-wide:` (wariant w `src/styles/global.css:6`), wpis historii `pushState` + `popstate` z tokenem, `leave()` przez `history.back()`, okienko `LeaveDialog` „Gra trwa. Wyjść?”, wyjście `PlayExitButton`, `Praise` (postać + 16 gwiazdek, `play-cheer`/`play-star`), `RoundButton` (✓ i „Nowa plansza”), `PaletteButton`, fokus po rozwiązaniu, blokada kontekstowego menu, Esc nie zamyka.
  - Sudoku-specyficzne: `startPlay/tapCell/tapTool/pressKey/checkPlay` z `src/lib/sudoku/play.ts`, `SudokuPlayBoard`, `GAME_KEYS`.
- `SudokuGenerator.tsx:171-199`: stan `playing`, `onPlay`/`playDisabled` do `CardPage` (`CardPage.tsx:43,73,197-202`: przycisk „Rozwiąż na ekranie” w osobnym wierszu na telefonie), `SudokuPlay` dostaje `card` (albo `null`, gdy strona nie ma karty), `colors`, `characterSrc`, `onNewBoard=handleGenerate`, `onClose`.
- Zły wynik: `WrongCellMark` (przerywana ramka, jedno miejsce wariantu; S-57 ma go podmienić) — `src/components/WrongCellMark.tsx`.
- Testy: `src/lib/sudoku/play.test.ts` (jednostkowe), e2e `tests/e2e/sudoku-on-screen.spec.ts` (tylko projekt `chromium`) i `sudoku-on-screen-layout.spec.ts` (telefony, tablet, poziom).

## Karta „Kto ma więcej” (zaobserwowane)

- Model: `MoneyCard { levelId, currency, rows: MoneyRow[], key }`, `MoneyRow { left, right, answer: "left"|"right"|"equal" }` (`src/lib/money/rules.ts:5-20`). Odpowiedź każdego rzędu jest już na karcie, więc sprawdzenie to porównanie z `row.answer`; solver niepotrzebny. `key` identyfikuje kartę (jak `SudokuCard.key`).
- Mapowanie znak ↔ odpowiedź: komentarz w `rules.ts:4`: `left` = „>”, `right` = „<”, `equal` = „=”.
- 5 rzędów na każdym poziomie (`rowCount: MONEY_SHEET.rowCount`, `levels.ts:103`), `layoutMoneySheet` (`layout.ts:103`) liczy układ A4; pole znaku to pusty kwadrat `rowLayout.sign` (`MoneySheet` w `MoneyGenerator.tsx:179-250`, `data-sign`). Kupka: `Pile` (`MoneyGenerator.tsx:256+`), prywatny dla `MoneyGenerator`, z obrazkami `moneyImage` przy kolorach (i plakietką wartości dla USD).
- Karta nie ma „Pokaż rozwiązanie”; ustawienia: poziom, waluta, kolory (`MoneySettings`); zmiana poziomu/waluty układa nową kartę, kolory nie (`MoneyGenerator.tsx:66-79`).
- `MoneyGenerator` nie ma jeszcze `onPlay`.

## Wnioski dla planu

1. **Wydzielić powłokę gry** (`PlayShell` w `src/components/`): historia/wyjście/okienko/praise/układ/`RoundButton`/`PaletteButton`, ze slotami: `board` (obszar kontenerowy `[container-type:size]`), `controls` (paleta + ✓), `solved`, `inProgress`, `title` (aria), `onKeyDown`, `onNewBoard`, `onClose`, `card === null` → wyjście. `SudokuPlay` staje się cienką nakładką; zachowanie sudoku nie może się zmienić (istniejące e2e to pilnują). To jest „wspólne z S-61”, na którym zbudują S-62–S-65.
2. **Moduł zasad** `src/lib/money/play.ts` (czysta funkcja jak `lib/sudoku/play.ts`): stan = znak na rząd (`null | MoneyAnswer`), `tool` (stempel) i `selected` (rząd), `dirty`, `solved`, `wrong` (indeksy rzędów). Różnice względem sudoku: brak gumki-wymogu? Gumka nie jest wymieniona w US-44 (trzy przyciski `<`, `>`, `=`); czyszczenie przez ponowne stuknięcie tym samym znakiem. Znaki się nie wyczerpują. ✓ aktywny, gdy każdy rząd ma znak. Klawiatura: wstępnie `<`, `>`, `=` wprost, strzałki góra/dół wybierają rząd, Backspace czyści, Enter sprawdza (do decyzji w planie, bo US-44 klawiatury nie wymaga).
3. **Wspólny kawałek stanu** „stempel + zaznaczone pole + ✓ + wrong + solved” jest ten sam co w sudoku; jawne wydzielenie generycznego silnika (`createPlayRules<TValue>`) rozważyć w planie, ale ryzyko regresji sudoku jest większe niż zysk przy jednej nowej karcie; S-62–S-65 mają inne mechaniki (wybór obrazka, kolejność, połączenia), więc generyczny jest tylko szkielet UI, nie reguły. Rekomendacja: wydzielić UI (powłoka), reguły rozdzielić per karta.
4. **Widok rzędów** (`MoneyPlayBoard`): 5 rzędów w jednym skalowanym SVG (kupki z istniejącego `Pile` — wymaga wydzielenia z `MoneyGenerator.tsx` do pliku współdzielonego, bez zmiany wyglądu karty), pole znaku jako przycisk ≥ 56 px w px ekranowych, znak rysowany kreską (nie czcionką, jak strzałki w kodowaniu). Układ: rzędy dzielą wysokość kontenera; w poziomie na telefonie 5 rzędów wymaga sprawdzenia, czy pole znaku mieści się ≥ 56 px (ryzyko; e2e na projektach `phone-360`, `pixel-7`, `tablet-768`).
5. Zły wynik: wariant startowy sudoku — przerywana obwódka na złych rzędach (nowy kształt prostokątny wokół rzędu albo wokół pola znaku; nowy komponent obok `WrongCellMark` albo jego uogólnienie), bez dobrej odpowiedzi. Roadmapa trzyma to jako nierozstrzygnięte (Owner: user, Block: no). Ryzyko z PRD: przy „<” / „>” oznaczenie złego rzędu zdradza zawężenie (zostają dwie możliwości).
6. **Integracja**: `MoneyGenerator` dostaje stan `playing`, `onPlay`, `playDisabled` do `CardPage`, `<MoneyPlay card colors characterSrc onNewBoard=handleGenerate onClose>`; karta dla gry = `view.verified.card`, tak jak w sudoku. Poza zakresem: tag/chip „Interaktywna”, `onScreen` w `cards.ts`.
7. **„Jak to działa”**: zdanie w `description` karty `pieniadze` (`src/lib/cards.ts:72`), tak jak w sudoku (`cards.ts:144`).
8. **Glosariusz**: `context/domain/glossary.md` „Karty na ekranie” (l. 139-160) trzeba rozszerzyć: „Rząd (gry)”, „Pole znaku”, „Znak”, uogólnić „Widok gry”/„Paleta”/„Stempel” tak, żeby nie wskazywały tylko na sudoku. Zasada: pojęcia najpierw.
9. **Testy**: jednostkowe `src/lib/money/play.test.ts` (stempel, rząd-potem-znak, czyszczenie, ✓, zły/dobry, remis, `playInProgress`); e2e `money-on-screen.spec.ts` (przebieg) i layout (telefony/tablet/poziom, pole ≥ 56 px, bez przewijania). Istniejące e2e sudoku na ekranie muszą przejść bez zmian po refaktorze.

## Luki / do rozstrzygnięcia w planie

- Gumka: czy potrzebna (US-44 jej nie wymienia; sudoku ma gumkę). Propozycja: bez gumki, trzy znaki wystarczają, czyszczenie ponownym stuknięciem.
- Wymiary 5 rzędów na telefonie w poziomie (pole znaku ≥ 56 px) — do zmierzenia w e2e.
- Czy postać w pochwale zostaje na całym polu rzędów (jak na planszy sudoku): tak, `Praise` jest absolutnie pozycjonowane w kontenerze.
- Nierozstrzygnięty wariant zła (Open Questions 23) — bierzemy startowy.

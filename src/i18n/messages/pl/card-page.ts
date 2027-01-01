import type { Dictionary } from "../../message.ts";

// The card page of a generator and its settings bar: Generuj and Drukuj, the dialogs, the notes, the sentences said
// instead of a card and the controls of the bar. Names of levels, modes, categories and currencies are in `levels.ts`,
// names of characters in `characters.ts`.
export const cardPage = {
  "cardPage.generate": "Generuj",
  "cardPage.print": "Drukuj",
  "cardPage.failed": "Nie udało się ułożyć karty.",
  "cardPage.showSolution": "Pokaż rozwiązanie",
  // Accessible name of the easy nonogram sheet, which is not the card title.
  "cardPage.nonogramSimpleSheet": "Nonogram ze znaczkami",

  "reprint.title": "Ta karta była już drukowana",
  "reprint.description": "Dziecko dostanie to samo zadanie drugi raz. Ułożyć nową kartę?",
  "reprint.same": "Drukuj tę samą",
  "reprint.new": "Nowa karta",

  "dialog.close": "Zamknij",

  "remember.saved": "Zapamiętane dla {name}",
  "remember.failed": "Nie udało się zapamiętać ustawień",

  "failure.invariant": "Karta nie przeszła sprawdzenia (kod: {code}). To błąd aplikacji.",
  "failure.exhaustedLevel": "Nie ma więcej różnych kart na poziomie „{level}”. Zmień ustawienia i spróbuj jeszcze raz.",
  "failure.exhaustedCategory":
    "Nie ma więcej różnych kart w kategorii „{category}” na poziomie „{level}”. Zmień ustawienia i spróbuj jeszcze raz.",

  // Accessible name of a bar button: "Poziom: 3".
  "bar.choiceName": "{label}: {value}",
  // The visible name in front of the value on the same button: "Poziom:".
  "bar.choiceLabel": "{label}:",
  "bar.level": "Poziom",
  "bar.chooseLevel": "Wybierz poziom",
  "bar.shape": "Kształt",
  "bar.chooseShape": "Wybierz kształt",
  "bar.nonogramLevel": "Poziom karty „Nonogram”",
  "bar.copyDrawingLevel": "Poziom karty „Skopiuj obrazek”",
  "bar.category": "Kategoria",
  "bar.chooseCategory": "Wybierz kategorię",
  "bar.mode": "Tryb",
  "bar.chooseMode": "Wybierz tryb",
  "bar.size": "Rozmiar",
  "bar.chooseSize": "Wybierz rozmiar",
  "bar.currency": "Waluta",
  "bar.colors": "Kolory",
  "bar.lines": "Linie",
  "bar.h24": "24 h",
  "bar.symbols": "Symbole",
  "bar.shapes": "Kształty",
  "bar.digits": "Cyfry",
  "bar.character": "Postać",
  "bar.chooseCharacter": "Wybierz postać",
  "bar.thisCardOnly": "Tylko na tę kartę",
  "bar.setFavorite": "Ustaw jako ulubioną {name}",
  "bar.saveProfileFailed": "Nie udało się zapisać profilu",

  "bar.answer": "Odpowiedź",
  "bar.chooseAnswer": "Wybierz odpowiedź",
} as const satisfies Dictionary;

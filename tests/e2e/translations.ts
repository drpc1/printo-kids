// Provenance: german-version (phase 1; S-73, GitHub 701)
// The languages the shared specs walk apart from Polish, which has its own specs: english-cards.spec.ts (every card
// page), english-print.spec.ts (every printed sheet) and translated-phone.spec.ts (the catalog and the game views on the
// narrowest phone) run once for each of them. The names of buttons and windows come from the dictionary with t(); what a
// language cannot get from there, its foreign words, is here.
import { languageTag, type LanguageId } from "../../src/i18n/languages.ts";

/** Words that must not show on a page of the language, because they were left in another one. */
export interface ForeignWords {
  letters: RegExp;
  /** Words without a foreign letter, so only the list finds them. */
  words: RegExp;
  /** Taken out before the check: a foreign word the language keeps on purpose. */
  allowed: RegExp;
}

export interface TranslatedLanguage {
  id: Exclude<LanguageId, "pl">;
  /** The language in English, for the names of the tests. */
  name: string;
  foreign: ForeignWords;
}

/** A new language adds an entry here. */
export const TRANSLATIONS: readonly TranslatedLanguage[] = [
  {
    id: "en",
    name: "English",
    foreign: {
      letters: /[ąćęłńóśźż]/i,
      words:
        /\b(generuj|drukuj|poziom|brak|wybierz|karta|zamknij|profil|meta|tryb|rozmiar|waluta|kategoria|kolory|linie|cyfry|zapisz|wykonaj|odczytaj|dorysuj|rano|wieczorem)\b/i,
      // The Polish currency keeps its own name in English.
      allowed: /\bzł(?:oty)?(?![\p{L}])/giu,
    },
  },
  {
    id: "de",
    name: "German",
    foreign: {
      letters: /[ąćęłńóśźż]/i,
      // Polish and English words. Those German shares with them ("Profil", "Start", "Linie", "Sudoku") are not here.
      words:
        /\b(generuj|drukuj|poziom|brak|wybierz|karta|plansza|zamknij|meta|tryb|rozmiar|waluta|kategoria|kolory|cyfry|zapisz|wykonaj|odczytaj|dorysuj|gumka|obrazek|pole|puste|wiersz|kolumna|tarcza|zegar|gotowe|rano|wieczorem|generate|print|level|cards?|board|choose|close|mode|size|currency|category|colou?rs?|lines|numbers|digits|write|follow|read|draw|match|pictures?|character|none|easy|medium|row|column|box|empty|rubber|leave|check|done|the|and|with|your|of|to)\b/i,
      // The sign of the Polish currency; its German name is "Zloty".
      allowed: /\bzł(?![\p{L}])/giu,
    },
  },
  {
    id: "es",
    name: "Spanish",
    foreign: {
      // Without "ó", a Spanish letter too.
      letters: /[ąćęłńśźż]/i,
      // Polish and English words, and a few German ones. "Meta", "color" and "Sudoku" are Spanish, so they are not here.
      words:
        /\b(generuj|drukuj|poziom|brak|wybierz|karta|plansza|zamknij|profil|start|tryb|rozmiar|waluta|kategoria|kolory|linie|cyfry|zapisz|wykonaj|odczytaj|dorysuj|gumka|obrazek|pole|puste|wiersz|kolumna|tarcza|zegar|gotowe|rano|wieczorem|generate|print|level|cards?|board|choose|close|mode|size|currency|category|colours?|colors|lines|numbers|digits|write|follow|read|draw|match|pictures?|character|none|easy|medium|row|column|box|empty|rubber|leave|check|done|finish|the|and|with|your|of|to|stufe|erstellen|drucken|figur|farben|und|mit)\b/i,
      // The sign of the Polish currency; its Spanish name is "esloti".
      allowed: /\bzł(?![\p{L}])/giu,
    },
  },
  {
    id: "fr",
    name: "French",
    foreign: {
      letters: /[ąćęłńóśźż]/i,
      // Polish and English words, and a few German, Spanish and Portuguese ones. "Profil", "mode", "image", "points"
      // and "Sudoku" are French too, so they are not here.
      words:
        /\b(generuj|drukuj|poziom|brak|wybierz|karta|plansza|zamknij|start|meta|tryb|rozmiar|waluta|kategoria|kolory|linie|cyfry|zapisz|wykonaj|odczytaj|dorysuj|gumka|obrazek|pole|puste|wiersz|kolumna|tarcza|zegar|gotowe|rano|wieczorem|generate|print|level|cards?|board|choose|close|size|currency|category|colou?rs?|lines|numbers|digits|write|follow|read|draw|match|pictures?|character|none|easy|medium|row|column|box|empty|rubber|leave|check|done|finish|the|and|with|your|of|to|stufe|erstellen|drucken|figur|farben|und|mit|nivel|ficha|imprimir|generar|gerar|cerrar|fechar)\b/i,
      // The sign of the Polish currency; its French name is "zlotys".
      allowed: /\bzł(?![\p{L}])/giu,
    },
  },
  {
    id: "pt",
    name: "Portuguese",
    foreign: {
      // Without "ó", a Portuguese letter too; with the Spanish letters and marks Portuguese does not have.
      letters: /[ąćęłńśźżñ¿¡]/i,
      // Polish, English, Spanish and Brazilian words, and a few German and French ones. "Meta", "Nonograma" and
      // "Sudoku" are Portuguese too, so they are not here. The ends of a word are checked by letters, because `\b` does
      // not see the end of "você".
      words:
        /(?<!\p{L})(generuj|drukuj|poziom|brak|wybierz|karta|plansza|zamknij|profil|start|tryb|rozmiar|waluta|kategoria|kolory|linie|cyfry|zapisz|wykonaj|odczytaj|dorysuj|gumka|obrazek|pole|puste|wiersz|kolumna|tarcza|zegar|gotowe|rano|wieczorem|generate|print|level|cards?|board|choose|close|mode|size|currency|category|colou?rs?|lines|numbers|digits|write|follow|read|draw|match|pictures?|character|none|easy|medium|row|column|box|empty|rubber|leave|check|done|finish|the|and|with|your|of|to|nivel|elige|dibujo|dibuja|imagen|hoja|lápiz|cuadrícula|cerrar|generar|siguiente|telas?|celular|celulares|arquivos?|você|vocês|usuário|salvar|baixar|stufe|erstellen|drucken|figur|farben|und|mit|niveau|fiche|imprimer|dessin|avec)(?!\p{L})/iu,
      // The sign of the Polish currency; its Portuguese name is "zlótis".
      allowed: /\bzł(?![\p{L}])/giu,
    },
  },
];

/** The words of `texts` left in another language. */
export function foreignWords(texts: readonly string[], { letters, words, allowed }: ForeignWords): string[] {
  return texts.filter((text) => {
    const rest = text.replace(allowed, "");
    return letters.test(rest) || words.test(rest);
  });
}

/** `lang` of the language's pages. */
export function langOf({ id }: TranslatedLanguage): string {
  return languageTag(id);
}

/** A regular expression that takes `text` literally. */
export function literal(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

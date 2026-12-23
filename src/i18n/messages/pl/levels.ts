import type { Dictionary } from "../../message.ts";

// What the lists of the settings bar offer: level names and descriptions, typical ages, modes, object categories and
// currencies. Keys use the ids of cards, levels, modes, categories and currencies. "Jak to działa" lists the levels
// from the same keys.
export const levels = {
  "level.numbered": "Poziom {n}",
  "level.easy": "łatwy",
  "level.medium": "średni",
  "level.hard": "trudny",

  "age.about3": "zwykle ok. 3 lata",
  "age.about4": "zwykle ok. 4 lata",
  "age.about5": "zwykle ok. 5 lat",
  "age.about6": "zwykle ok. 6 lat",
  "age.about7": "zwykle ok. 7 lat",
  "age.7to8": "zwykle 7–8 lat",
  "age.teens": "zwykle nastolatki",

  "levels.labirynt.lat3": "najszersze alejki, krótka droga",
  "levels.labirynt.lat4": "szerokie alejki, kręta droga",
  "levels.labirynt.lat5": "węższe alejki, dłuższa kręta droga",
  "levels.labirynt.lat6": "wąskie alejki, długa kręta droga",
  "levels.labirynt.lat7": "bardzo wąskie alejki, bardzo długa droga",
  "levels.labirynt.nastolatek": "najwęższe alejki, start i meta w rogach",

  "levels.symetria.lat4": "duża kratka, podpowiedź przy osi",
  "levels.symetria.lat5": "średnia kratka, bez podpowiedzi",
  "levels.symetria.lat6": "mniejsza kratka, bez podpowiedzi",
  "levels.symetria.lat7": "mała kratka, bogatsze obiekty",

  "levels.sekwencje.lat4": "dwa kształty na zmianę, 1 puste pole",
  "levels.sekwencje.lat5": "wzory z kształtów, 1–2 puste pola",
  "levels.sekwencje.lat6": "dłuższe wzory z kształtów, 2 puste pola",
  "levels.sekwencje.lat7": "kształt z liczbą, liczby w dół, dłuższe wzory; 2–3 puste pola",

  "levels.sudoku.single": "jeden poziom",
  "levels.sudoku.singleDescription": "w każdym wierszu brakuje jednego pola",
  "levels.sudoku.blanks": {
    one: "{count} puste pole z {total}",
    few: "{count} puste pola z {total}",
    many: "{count} pustych pól z {total}",
    other: "{count} pustego pola z {total}",
  },

  "levels.nonogram.latwy": "znaczki przy wierszach, duża kratka",
  "levels.nonogram.sredni": "liczby przy wierszach i kolumnach",
  "levels.nonogram.trudny": "liczby, gęsta kratka, bogatszy obrazek",

  "levels.dyktando.lat5": "duża kratka, prosty obiekt",
  "levels.dyktando.lat6": "mniejsza kratka, więcej poleceń",
  "levels.dyktando.lat7": "mała kratka, bogaty obiekt, najwięcej poleceń",

  "levels.kopiuj.latwy": "duża kratka, prosty obrazek",
  "levels.kopiuj.sredni": "mniejsza kratka, więcej szczegółów",
  "levels.kopiuj.trudny": "drobna kratka, bogaty obrazek",

  // "Kto ma więcej": the descriptions are composed from the nominals of the level. A value is written with the sign of
  // its currency (`money.value.*` for each value, `money.list.*` around the joined values).
  "money.value.pln": "{value}",
  "money.value.eur": "{value}",
  "money.value.usd": "{value}",
  "money.list.pln": "{values} zł",
  "money.list.eur": "{values} €",
  "money.list.usd": "{values} $",
  "money.coin.one": "moneta {values}",
  "money.coin.many": "monety {values}",
  "money.note.one": "banknot {values}",
  "money.note.many": "banknoty {values}",
  "money.level.latwy": "{pieces}, małe kupki, liczba sztuk nie myli",
  "money.level.sredni": "{pieces}, liczba sztuk czasem myli",
  "money.level.trudnyCoinsAndNotes": "monety i banknoty do {amount}, liczba sztuk często myli",
  "money.level.trudnyNotes": "banknoty do {amount}, liczba sztuk często myli",

  // The name in the currency list, the heading of its levels on "Jak to działa" and half a sentence in the list.
  "currency.pln.name": "złote",
  "currency.pln.heading": "Złote",
  "currency.pln.description": "monety i banknoty w złotych",
  "currency.eur.name": "euro",
  "currency.eur.heading": "Euro",
  "currency.eur.description": "monety i banknoty w euro",
  "currency.usd.name": "dolary",
  "currency.usd.heading": "Dolary",
  "currency.usd.description": "banknoty w dolarach",

  "levels.krzyzowka.poziom1": "dodawanie do 10",
  "levels.krzyzowka.poziom2": "dodawanie i odejmowanie do 10",
  "levels.krzyzowka.poziom3": "dodawanie i odejmowanie do 20",
  "levels.krzyzowka.poziom4": "dodawanie i odejmowanie do 100",
  "levels.krzyzowka.poziom5": "mnożenie do 30",
  "levels.krzyzowka.poziom6": "mnożenie i dzielenie do 50",
  "levels.krzyzowka.poziom7": "wszystkie cztery działania do 100",

  "levels.zegar.poziom1": "pełne godziny",
  "levels.zegar.poziom2": "pełne godziny i wpół do",
  "levels.zegar.poziom3": "kwadranse",
  "levels.zegar.poziom4": "co 5 minut",
  "levels.zegar.poziom5": "co minutę",
  "mode.zegar.odczytaj.name": "Odczytaj",
  "mode.zegar.odczytaj.description": "dziecko wpisuje godzinę",
  "mode.zegar.dorysuj.name": "Dorysuj",
  "mode.zegar.dorysuj.description": "dziecko rysuje wskazówki",
  "mode.zegar.polacz.name": "Połącz",
  "mode.zegar.polacz.description": "dziecko łączy zegar z godziną",

  "levels.kodowanie.poziom1": "kratka 5×5, krótka droga",
  "levels.kodowanie.poziom2": "kratka 6×6, dłuższa droga",
  "levels.kodowanie.poziom3": "kratka 8×8, więcej zakrętów",
  "levels.kodowanie.poziom4": "kratka 10×10, zapis „3 →”",
  "mode.kodowanie.zapisz.name": "Zapisz",
  "mode.kodowanie.zapisz.description": "dziecko zapisuje drogę",
  "mode.kodowanie.wykonaj.name": "Wykonaj",
  "mode.kodowanie.wykonaj.description": "dziecko idzie za strzałkami",

  "levels.odnajmniejszego.latwy": "3 obrazki, wyraźne różnice",
  "levels.odnajmniejszego.sredni": "4 obrazki, mniejsze różnice",
  "levels.odnajmniejszego.trudny": "5 obrazków, małe różnice",

  "levels.liczby.poziom1": "liczby do 15, duża kratka",
  "levels.liczby.poziom2": "liczby do 20",
  "levels.liczby.poziom3": "liczby do 30",
  "levels.liczby.poziom4": "liczby do 50, mniejsza kratka",
  "levels.liczby.poziom5": "liczenie co 2 do 60",
  "levels.liczby.poziom6": "liczenie co 5 do 200",

  "levels.niepasuje.latwy": "4 obrazki, kształt albo rozmiar, reszta jednakowa",
  "levels.niepasuje.sredni": "5 obrazków, także liczba i kolor, jedna cecha myli",
  "levels.niepasuje.trudny": "6 obrazków, także rodzaj obiektu, dwie cechy mylą",

  "levels.szlaczki.poziom1": "po kropkach, proste wzory, 4 rzędy",
  "levels.szlaczki.poziom2": "po kropkach, więcej wzorów, 5 rzędów",
  "levels.szlaczki.poziom3": "dwa powtórzenia po kropkach, dalej sam, 6 rzędów",
  "levels.szlaczki.poziom4": "dokończ wzór linią w liniaturze, 7 rzędów",

  "levels.cienie.latwy": "4 pary, różne rzeczy",
  "levels.cienie.sredni": "5 par, wyraźnie różne cienie",
  "levels.cienie.trudny": "6 par, podobne cienie",
  "levels.cienie.pozy": "6 par, bardzo podobne cienie",

  "category.wszystkie": "Wszystkie",
  "category.zwierzeta": "Zwierzęta",
  "category.jedzenie": "Jedzenie",
  "category.przyroda": "Przyroda",
  "category.kosmos": "Kosmos i maszyny",
  "category.budowle": "Domy i budowle",
  "category.ksztalty": "Kształty",
  "category.boze-narodzenie": "Boże Narodzenie",
  "category.zima": "Zima",
  "category.wiosna": "Wiosna",
  "category.lato": "Lato",
} as const satisfies Dictionary;

---
change_id: gray-pictures
title: "Szare rysunki zamiast czarnych sylwetek w „Policz”, „Który nie pasuje” i „Od najmniejszego”"
status: archived
created: 2026-12-31
updated: 2027-01-02
issue: null
archived_at: 2027-01-02T19:57:46Z
---

## Notes

Decyzja użytkowniczki 2026-12-31: bez kolorów rysunki tych kart są w odcieniach szarości, tak jak towary „Sklepiku” (zmiana `shop-gray-goods`, PR 836, na której stoi ta gałąź). Porównanie: `porownanie.png` (kolor, szarość bez rozjaśnienia, czerń).

- Wspólny kod: `src/lib/drawings/gray.ts`; szare pliki robi `scripts/drawings-gray.mjs` (dawny `shop-gray.mjs`), 684 rysunki (z dziewięcioma „zwierzętami świata” z PR 839), 23 MB, 0,8 ciemności oryginału.
- Zostają czarne: „Cienie” (cień jest zadaniem), karty na kratkach (symetria, skopiuj obrazek, nonogram), kontury (sudoku, sekwencje, pieniądze).
- Bez zmian: losowanie kart i próg różnicy cieni (liczą z masek w kodzie) oraz lista 9 rysunków wyłączonych z „Policz” z powodu nieczytelnej sylwetki.
- Sprzątanie po scaleniu: czarne kopie z `public/drawings/` (117 plików) usunięte, bo żadna karta ich nie pokazuje. Czarne cienie ma tylko karta „Cienie” w `public/shadows/`.
- Wydruk próbny 1:1: użytkowniczka potwierdziła 2027-01-02, że odcienie są w porządku. Jasność 0,8 zostaje.

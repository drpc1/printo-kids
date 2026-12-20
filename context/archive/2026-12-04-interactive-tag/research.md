# Research: tag „Interaktywna” i chip „Interaktywne” (S-66)

Zakres: sprawdzone `src/lib/cards.ts`, `src/components/CardCatalog.astro`, `src/pages/how-it-works.astro`, `src/lib/cards.test.ts`, `tests/e2e/catalog.spec.ts`, `tests/e2e/how-it-works.spec.ts`, `context/domain/glossary.md`.

## Ustalenia

- `CardKind` (`src/lib/cards.ts:16`) ma `skills` (1–2 z `CARD_SKILLS`, `cards.ts:6`) i `description`. Cechy `onScreen` nie ma nigdzie w `src` ani `tests`.
- Katalog (`CardCatalog.astro`) renderuje chipy z `[{wszystkie}, ...CARD_SKILLS]` (ukryte do uruchomienia skryptu), a każde `<li>` niesie `data-skills`. Filtr `applySkill` chowa `li`, których `data-skills` nie zawiera wybranej wartości; wybór nie jest zapamiętywany, reset przy `pageshow`.
- Tagi umiejętności: `<span>` w rogu miniatury (`top-1.5 left-1.5`, kolumna, `cardSkillLabels`). Tag „Interaktywna” może iść do tego samego kontenera jako ostatni (nie zajmuje limitu, bo to osobna cecha, a nie element `skills`).
- „Jak to działa”: wiersze „Ustawienia i zasady” to tablica `settingsRows` w `how-it-works.astro` (3 wiersze, alfabetycznie po polsku: Poziomy, Postać i własny obrazek, Profil dziecka i ulubiona postać — sprawdza to e2e `how-it-works.spec.ts:114`, które liczy 3 wiersze). Dodanie wiersza „Karty na ekranie” zmienia liczbę na 4 i wymaga aktualizacji testu; sortowanie `localeCompare("pl")` wymaga umieszczenia wiersza między „Karty…” → po „Poziomy”? (Karty < Poziomy < Postać < Profil).
- Wiersz karty ma zdanie o ekranie w `description`: sudoku (`cards.ts:144`) i „Kto ma więcej” (`cards.ts:72`) już je mają (S-61 scalone, PR #540; `CardPage.tsx:70,206` ma `onPlay`). Zatem dwie karty mają dziś wersję na ekranie.
- Glosariusz: wiersz „Umiejętność” (glossary.md:16) nazywa błędnie „tag” jako „nie nazywaj”; PRD v8 mówi „tag Interaktywna”. Sekcja „Karty na ekranie” w glosariuszu nie ma terminu „tag Interaktywna”/`onScreen`.
- Testy: `cards.test.ts` pilnuje umiejętności (kolejność, ≥2 karty); e2e `catalog.spec.ts:488+` chipy umiejętności.

## Luki

- Czy ustawić `onScreen` także dla „Kto ma więcej” (wdrożone w S-61)? PRD: tag dopiero z wdrożoną wersją na ekranie → tak; brief zadania zakładał tylko sudoku (stan sprzed S-61).
- Nie sprawdzano e2e telefonu dla tagów (`phone-layout.spec.ts`) poza grep po nazwie.

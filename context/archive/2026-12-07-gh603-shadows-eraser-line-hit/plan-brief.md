# Gumka zdejmuje linię w „Cieniach” po dotknięciu jej środka — Plan Brief

> Full plan: `context/changes/gh603-shadows-eraser-line-hit/plan.md`
> Research: `context/changes/gh603-shadows-eraser-line-hit/research.md`

## What & Why

W grze „Cienie” na ekranie gumka zdejmuje linię tylko po dotknięciu kropki na jej końcu; środek linii nic nie robi, więc dziecko nie może jej wskazać tam, gdzie ją widzi (GitHub 603). Zmiana pozwala zdjąć linię dotknięciem w dowolnym miejscu jej długości.

## Starting Point

Linie SVG mają `pointerEvents="none"`, a dotyk odbierają tylko pola przy obrazku i cieniu; środkowy pas planszy nie ma celu dotyku. Reguła zdjęcia linii (`tapDot` z gumką → `unlink`) już istnieje i działa po kropce obrazka danej linii.

## Desired End State

Przy włączonej gumce dotknięcie w pobliżu linii zdejmuje ją; przy przecięciu znika linia bliższa palcowi; dotyk daleko od linii nic nie robi. Bez gumki nic się nie zmienia. PRD opisuje nową regułę.

## Key Decisions Made

| Decision | Choice | Why | Source |
| --- | --- | --- | --- |
| Gdzie żyje logika | Czysta funkcja `line-hit.ts`, `play.ts` bez zmian | Reguła zdjęcia linii już jest; dochodzi tylko wybór linii z dotyku | Research |
| Przecięcie linii | Linia najbliższa dotyku (odległość od odcinka) | Przewidywalne dla dziecka, niezależne od kolejności w DOM | Plan |
| Dotyk linii bez gumki | Nie działa, tylko z gumką | Zgodne ze zgłoszeniem; nie zmienia rysowania nowych linii | Plan |
| Inne karty | Poza zakresem | Nie rysują linii | Research |
| Promień trafienia | Start 8 jednostek planszy, do potwierdzenia na telefonie | Palec dziecka potrzebuje większego celu niż linia 2,8 | Plan |

## Scope

**In scope:** funkcja wyboru linii z testami, warstwa dotyku w `ShadowsPlayBoard.tsx`, test e2e, przepisane zdanie o gumce w US-48.

**Out of scope:** reguły w `play.ts`, dotyk linii bez gumki, inne karty, wygląd linii, podświetlanie linii pod palcem.

## Architecture / Approach

Przy włączonej gumce przezroczysty prostokąt pod polami dotyku połówek rzędów łapie dotyk, zamienia współrzędne ekranu na jednostki planszy i pyta `nearestLinkedPicture`. Wynik trafia do istniejącego `onTap` jako kropka obrazka tej linii, więc `tapDot` zdejmuje linię jak dotąd.

## Phases at a Glance

| Phase | What it delivers | Key risk |
| --- | --- | --- |
| 1. Wybór najbliższej linii | `line-hit.ts` + testy jednostkowe | Błędne odległości przy końcach odcinka |
| 2. Dotyk w widoku, e2e i PRD | Warstwa dotyku z gumką, test e2e, reguła w PRD | Promień trafienia i przeliczenie współrzędnych na telefonie |

**Prerequisites:** osobna gałąź od `main` (bieżąca to `feat/gh600-shadows-eraser`); nowy plik testowy dopisany do skryptu `test` w `package.json`.
**Estimated effort:** ok. 1 sesja, 2 fazy.

## Open Risks & Assumptions

- Promień 8 jednostek to wartość startowa; wygodę dla palca potwierdza ręczny test na telefonie.
- Zakładam, że `getScreenCTM()` daje poprawne przeliczenie także w oknie gry skalowanym przez `PlayShell`.

## Success Criteria (Summary)

- Z gumką dotknięcie środka linii zdejmuje ją, a przy przecięciu znika bliższa.
- Bez gumki i daleko od linii dotyk nic nie zmienia.
- `npm test`, lint, depcruise, astro check, build i e2e „Cienie” są zielone.

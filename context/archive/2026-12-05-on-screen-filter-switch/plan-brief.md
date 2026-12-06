# Przełącznik „Interaktywne karty” zamiast chipa — Plan Brief

> Full plan: `context/changes/on-screen-filter-switch/plan.md`

## What & Why

Chip „Interaktywne” (S-66) nie pasuje do pytania „Co dziś ćwiczymy?” i jako jeden wybór wykluczał chipy umiejętności. Zastępuje go przełącznik „Interaktywne karty”, który łączy się z umiejętnością; tag na miniaturze wygląda inaczej niż tagi umiejętności.

## Starting Point

Katalog (`CardCatalog.astro`) ma chip „Interaktywne” jako ostatni z chipów i tag „Interaktywna” w lewym rogu, identyczny z tagami umiejętności. Pięć kart ma `onScreen: true`. PRD i glosariusz są już poprawione.

## Desired End State

Przełącznik pod chipami, domyślnie wyłączony i niezapamiętywany; „Logika” + przełącznik pokazuje karty z logiką, które dziecko rozwiąże na ekranie. Tag w prawym górnym rogu, w kolorze akcentu, z ikoną ekranu. „Jak to działa” mówi o przełączniku.

## Key Decisions Made

| Decision       | Choice                                                  | Why                                                     | Source |
| -------------- | ------------------------------------------------------- | ------------------------------------------------------- | ------ |
| Kontrolka      | przełącznik zamiast chipa                               | to inne pytanie niż umiejętność; ma się łączyć z chipem | User   |
| Nazwa          | „Interaktywne karty”                                    | decyzja użytkowniczki                                   | User   |
| Tag            | prawy górny róg, akcent, ikona ekranu                   | nie ma wyglądać jak tag umiejętności                    | Plan   |
| Implementacja  | natywny `button role="switch"` w Astro, bez wyspy React | strona jest statyczna; stan w DOM jak chipy             | Plan   |
| Zapamiętywanie | brak, reset na `pageshow`                               | jak chipy umiejętności (PRD)                            | PRD    |
| Roadmapa       | bez zmian                                               | poprawka do S-66, nie nowy slice                        | Plan   |

## Scope

**In scope:** `cards.ts` (stała), `CardCatalog.astro`, `how-it-works.astro`, testy jednostkowe i e2e.
**Out of scope:** zapamiętywanie, widoki gry, `onScreen` kolejnych kart, roadmapa.

## Architecture / Approach

Stan filtra to dwie zmienne (`skill`, `onScreen`); karta widoczna, gdy pasuje do obu. Skrypt i reset jak dziś.

## Phases at a Glance

| Phase              | What it delivers                     | Key risk                    |
| ------------------ | ------------------------------------ | --------------------------- |
| 1. Katalog         | przełącznik, filtr łączony, nowy tag | układ na telefonie 360 px   |
| 2. „Jak to działa” | wiersz bez chipa, e2e                | test szukający słowa „chip” |

Prerequisites: S-66 scalone (jest). Effort: mały, dwa małe commity, jeden PR.

# Fundament wielojęzyczności (F-04) — Plan Brief

> Full plan: `context/changes/i18n-foundation/plan.md`
> Research: `context/changes/i18n-foundation/research.md`
> Decyzje: `context/changes/i18n-foundation/decisions.md`

## What & Why

Aplikacja ma być w sześciu językach (M-9). F-04 to mechanizm, przez który pójdzie każdy z nich:

- wybór języka zapamiętany tylko na urządzeniu;
- adresy per język z `lang` i `hreflang`;
- struktura tłumaczeń, w której brak klucza daje czerwony test;
- głośnik wybierający głos języka polecenia.

Fundament obejmuje tylko mechanizm i mały dowód, a teksty całej aplikacji przenosi S-72 (angielski).

## Starting Point

Nie ma żadnego mechanizmu języka. Polski jest wpisany w ok. 144–170 plikach, w sortowaniu, w odmianie, w porze dnia zegara, w domyślnej walucie i w głosie (`pickPolishVoice`). Strony są statyczne, a adresy kart pochodzą z `CARD_KINDS[].href`. Staging dostaje `noindex` z middleware.

## Desired End State

- `/pl/…` i `/en/…` działają dla każdej strony z `lang`, `hreflang` i canonical.
- `/maze` i inne adresy bez prefiksu pokazują polski i przenoszą na zapamiętany język.
- Przełącznik obok rogu profilu zmienia język i zapamiętuje wybór.
- Na `/en/…` stopka, przycisk „Wszystkie karty” i nazwa dostępna głośnika są po angielsku.
- Na produkcji angielskiego nie widać do S-72.
- Polski, e2e i druk A4 działają bez zmian.

## Key Decisions Made

| Decision              | Choice                                                                                | Why (1 sentence)                                                                | Source                            |
| --------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------- |
| Adresy                | prefiks dla każdego języka (`/pl/`, `/en/`), część karty wspólna                      | wersje są równe i każda ma swój adres dla `hreflang`                            | Plan (użytkowniczka)              |
| Adres bez prefiksu    | polski alias (canonical → `/pl/…`), skrypt w `<head>` przenosi na zapamiętany język   | stare linki, smoke i e2e zostają zielone, nic nie idzie na serwer               | Plan (użytkowniczka)              |
| Pierwszy wybór        | z adresu, potem przełącznik rodzica; bez języka przeglądarki                          | przewidywalnie i bez automatycznych przekierowań (Playwright działa jako en-US) | Plan (użytkowniczka)              |
| Widoczność do S-72    | język w przygotowaniu działa poza hostem produkcji; na produkcji 404                  | wydanie `main` → `prod` nie pokaże półangielskiej strony                        | Plan (użytkowniczka)              |
| Języki w F-04         | `pl` i `en` (`en-GB`)                                                                 | bez nieprzejrzanych tłumaczeń; DE/ES/PT/FR dopisują swoje slice'y               | Plan (użytkowniczka)              |
| Skąd wiadomo o języku | z adresu (middleware + `locals`), nie z `localStorage` ani ciasteczka                 | tekst Astro powstaje na serwerze, a ciasteczko wysyłałoby wybór                 | Research                          |
| Struktura tłumaczeń   | własne pliki `src/i18n/` (polski = źródło kluczy), `Intl.PluralRules`, bez biblioteki | brak klucza psuje build i test, bez nowej zależności                            | Plan (użytkowniczka)              |
| Przełącznik           | jeden przycisk 44 px obok rogu profilu z kodem drugiego języka („EN” / „PL”)          | mieści się obok rogu na telefonie 360 px bez nachodzenia na „Wszystkie karty”   | Plan (użytkowniczka, przegląd F3) |
| Nazwy postaci         | tłumaczone, id bez zmian                                                              | rodzic z zagranicy rozumie listę, profile działają w każdym języku              | Plan (użytkowniczka)              |
| Waluta                | domyślna wg języka: PLN / EUR / GBP dla `en` (GBP w S-72)                             | dziecko z UK liczy funty                                                        | Plan (użytkowniczka)              |
| Zegar                 | jedna reguła, przetłumaczone słowa pory dnia, bez am/pm                               | jeden układ karty                                                               | Plan (użytkowniczka)              |
| Głos                  | dla języka zdania polecenia; bez takiego głosu przycisku nie ma                       | do S-72 polskie zdanie na `/en/` czyta polski głos, nie angielski akcent        | Plan (użytkowniczka + kod)        |
| Długie teksty na A4   | odłożone; w S-72 pokazujemy konkretne teksty i decydujemy                             | użytkowniczka chce decydować na przykładach                                     | Plan (użytkowniczka)              |

## Scope

**In scope:**

- rejestr języków i słowniki PL/EN z testem kompletności;
- pamięć wyboru na urządzeniu;
- middleware prefiksu, `lang`, `hreflang`, canonical i alias z przeniesieniem;
- linki z prefiksem i bramka produkcji;
- przełącznik obok rogu profilu;
- wycinek: stopka, „Wszystkie karty”, nazwa dostępna głośnika;
- `pickVoice(voices, language)`;
- przepisanie reguły w AGENTS.md, PRD, `prd-index.md` i słowniku;
- pełna regresja polskiego.

**Out of scope:**

- reszta tekstów (S-72);
- języki DE, ES, PT, FR (S-73–S-76);
- GBP i zmiana domyślnej waluty;
- tłumaczenie pory dnia i odmiany w kartach;
- sortowanie po języku;
- zmiany druku i czcionek;
- wykrywanie języka przeglądarki i ciasteczko;
- przetłumaczone ścieżki;
- mapa strony;
- nagrania (S-77).

## Architecture / Approach

Middleware rozbiera `/<język>/<reszta>`, ustawia `locals.language` i robi rewrite na tę samą stronę, więc 18 stron się nie kopiuje. `Layout` bierze z `locals` `lang`, `hreflang` i canonical. Na adresie bez prefiksu wstawia krótki skrypt przeniesienia. Wyspy czytają język z `<html lang>` (`useLanguage`). Teksty idą przez `t(language, key)` ze słowników `src/i18n/messages/*.ts`. Listę dostępnych języków (bramka hosta produkcji) daje jedna funkcja dla serwera, `<head>` i przełącznika.

## Phases at a Glance

| Phase                             | What it delivers                                                     | Key risk                                                          |
| --------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 1. Rejestr języków i tłumaczenia  | `src/i18n/`, test kompletności, `language-choice`                    | test, który nie łapie brakującego klucza (sprawdzany żywotnością) |
| 2. Adresy i `<head>`              | `/pl/`, `/en/`, alias, `hreflang`, canonical, linki, smoke           | `next(rewrite)` na workerd i wszystkie e2e polskie                |
| 3. Przełącznik i wycinek dowodowy | przełącznik obok rogu, stopka/„Wszystkie karty”/głośnik z `t()`, e2e | nachodzenie na róg profilu na telefonie 360 px                    |
| 4. Język głosu głośnika           | `pickVoice`, `speech.language`, przypadki `pl` i `en`                | zmiana `useSyncExternalStore` łamiąca dzisiejsze wykrywanie głosu |
| 5. Dokumenty i regresja           | AGENTS.md, PRD, indeks, słownik; pełne e2e, smoke, druk A4           | PRD z historią zamiast reguły                                     |

**Prerequisites:** PR #723 (otwarcie M-9) zmergowany albo ta gałąź na nim oparta; `npm ci` w worktree (brak własnego `node_modules`).
**Estimated effort:** ok. 4–5 sesji, po jednej na fazę, każda z własnym PR i `/10x-impl-review`.

## Open Risks & Assumptions

- `next(rewritePayload)` jest w typach Astro 7.3.2, ale działanie na adapterze Cloudflare sprawdza dopiero smoke fazy 2.
- Skrypt przeniesienia działa w `<head>`, zanim przeglądarka pokaże stronę, więc polska strona nie mignie. Kosztem braku ciasteczka jest jedno dodatkowe ładowanie strony na adresie bez prefiksu.
- Na produkcji `/en/…` daje domyślną stronę 404 Astro (nie ma własnej `404.astro`).
- Host produkcji jest jedną stałą (`printo-kids.printokids.workers.dev`). Własna domena w przyszłości wymaga zmiany tej stałej w jednym miejscu.

## Success Criteria (Summary)

- Rodzic przełącza język obok rogu profilu, widzi wycinek po angielsku, a urządzenie pamięta wybór także pod starym adresem.
- Brak klucza w `en` daje czerwony build i test.
- Polski działa i drukuje się dokładnie jak dziś: e2e, smoke i druk A4 są zielone.

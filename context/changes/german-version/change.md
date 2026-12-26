---
change_id: german-version
title: Wersja niemiecka (S-73)
status: implementing
created: 2026-12-26
updated: 2026-12-26
issue: 701
archived_at: null
---

## Notes

Roadmapa S-73, GitHub 701. Rodzic używa aplikacji po niemiecku i drukuje wszystkie rodzaje kart po niemiecku; głośnik czyta po niemiecku.

- Warunek wstępny: S-72 (`english-version`) zamknięte. Stan z 2026-12-26: poprawki tłumaczenia są na `main`, a faza 7b czeka.
- Tłumaczenie musi sprawdzić osoba znająca niemiecki (GitHub 701). Bez tego język zostaje w przygotowaniu.
- Research, plan i jego przegląd powstały 2026-12-26 bez rozmowy z użytkowniczką. Założenia i pytania do niej są w `plan.md`, sekcje „Założenia” i „Otwarte pytania”.

### Sprawdzenie przed fazą 1 (2026-12-26, na 23d534f4)

Decyzja użytkowniczki z 2026-12-26 zastępuje warunek „S-72 zamknięte”: kolejne języki ruszają, a wydania na produkcję nie ma, dopóki nie powstaną. Przełącznik to przycisk z kodem bieżącego języka i listą, już przy dwóch językach (pytanie 1).

Lista z `plan.md`, „Do ponownego sprawdzenia po zamknięciu S-72”:

- **Faza 7b**: zmergowana. `en.inProduction: true`, a bramkę produkcji sprawdza `languagesOn()` na sztucznym języku `xx`. Kod `de` jako przykład nieznanego języka był jeszcze w `languages.test.ts` i `language-choice.test.ts`; faza 1 zmieniła go na `xx`.
- **Próbne wydruki 4.6–4.8** oraz **głośnik na iPhonie i Androidzie (6.4, 6.5)**: dalej otwarte. Limity w znakach z `research.md` pozostają szacunkiem.
- **S-78**: zmergowane. Gra zegara ma tryby Odczytaj i Połącz, a oba czytają polecenie z kartki. Tekstów jest 414 (355 w słowniku aplikacji, 59 w słowniku stron), razem z nazwą przełącznika dodaną w fazie 1. Zdań czytanych przez głośnik jest 15, drukowanych 31.
- **S-79** i **faza 2 planów S-74 i S-75**: jeszcze nie weszły.
- **Przegląd fazy 7b**: nie ma uwag, które zmieniają fazę 1.
- **Dokumenty po 7b**: PRD („Wersje językowe”) i słownik domeny opisują jeszcze przełącznik jako link z kodem drugiego języka. Zmienia je faza 6.

# Pomiary (CPU, `cpuClock()`, ten komputer)

## Przed optymalizacją

Zimne pierwsze Generuj „Wszystkie”, osobny proces, 3 przebiegi: lat5 0,80–0,83 s, lat6 1,0–1,2 s, lat7 2,1–2,5 s.

Nowe testy budżetu (próg 800 ms, średnia z 3 budowań w jednym procesie): lat5 i lat6 zielone, **lat7 czerwony: 1005 ms na budowanie** (`engine.test.ts`). Test łączny na 15 s przechodził.

## Po optymalizacji

Zbiór kart: odcisk (sha1 z JSON kart) + `total` + `passing` + liczba różnych obrysów, dla każdego z 3 poziomów × 10 kategorii (30 wierszy), identyczny przed i po zmianie.

Zimne pierwsze Generuj „Wszystkie”, osobny proces, 3 przebiegi: lat5 0,25–0,33 s, lat6 0,38–0,47 s, lat7 0,69–0,74 s (było 0,80 / 1,0–1,2 / 2,1–2,5 s). Średnia z 3 budowań w jednym procesie (test): lat5 229, lat6 130, lat7 214 ms.

Co dało zysk (lat7, zimne): pamięć wyniku po sylwetce 2,1 → 1,25 s; klucze liczbowe zamiast tekstowych 1,25 → 1,0 s; tablice typowane w wypełnianiu dziur 1,0 → 0,95 s; sylwetka budowana dopiero dla nowego podpisu (`SilhouetteDraft`) 0,95 → 0,7 s.

Budżet 500 ms średniej: kod sprzed zmiany 1005 ms (czerwony); celowe zepsucie (pamięć sylwetek wyłączona) lat7 823 ms czerwony, lat5 i lat6 zielone.

## Odchylenie od planu

Budżet w teście to 750 ms (plan: 800): przy pełnym `npm test` obok lat7 mierzył 542 ms, więc 500 ms było niestabilne. Oba pozostałe poziomy mają duży zapas.

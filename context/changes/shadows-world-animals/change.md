---
change_id: shadows-world-animals
title: "Cienie: nowa rodzina „zwierzęta świata”"
status: implementing
created: 2026-12-31
updated: 2027-01-01
issue: 831
archived_at: null
---

## Notes

GitHub 831. Zakres i ryzyka są w issue, prompty w `prompts.md`, wzór stylu do załączenia w `wzor-stylu.png` (złożony z rysunków rodzin `safari`, `zwierzeta-farma` i `zwierzeta-farma-2`).

Arkusz Z1 (`arkusze/zwierzeta-swiata.jpg`) przyszedł 2026-12-31, zrobiony własnym Stylem `@printokids` w Gemini, i jest przyjęty 2027-01-01, razem z ilością futra.

- Rodzina `zwierzeta-swiata` ma 9 rysunków: kapibara, leniwiec, panda, koala, kangur, wielbłąd, lama, krokodyl, panda mała. Najmniejsza różnica cieni to 0,329 (próg 0,08), z miar wychodzi Poziom 2, bez wyjątku.
- Wycięcie: `ONLY=zwierzeta-swiata OUT=<plik> CHANGE=shadows-world-animals node scripts/shadows-cutout.mjs context/changes/shadows-world-animals/arkusze rodziny`, dane wklejone do `rodziny-z-arkuszy.data.ts`, potem `node scripts/shadows-colors.mjs`.
- Rodzina jest w kategorii „Zwierzęta”, więc rysunki losują też „Policz” i „Który nie pasuje”; „Od najmniejszego” bierze je z katalogu. Wszystkie cienie da się nazwać, nic nie doszło do listy wyłączonych z „Policz”.
- Miniatura „Cieni” ma nowe ziarno: ze starym wylosowała cięższe obrazki i urosła z 447 do 705 KB, teraz ma 427 KB.
- Szare kopie: zmiana `gray-pictures` wymaga pliku `-szary.png` do każdego rysunku. Ta z dwóch zmian, która wejdzie druga, uruchamia `scripts/drawings-gray.mjs`.

Zostało: wydruk (czytelność w polu 35–52 mm, w kolorze i w czerni). Z2 (kapibara w pozach) jest opcjonalny i nie wchodzi w tę zmianę.

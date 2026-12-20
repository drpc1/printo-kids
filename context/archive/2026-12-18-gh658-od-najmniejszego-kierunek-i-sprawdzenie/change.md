---
change_id: gh658-od-najmniejszego-kierunek-i-sprawdzenie
title: Od najmniejszego na ekranie: kierunek niewidoczny i ✓ zdradza brak dobrych rzędów
status: archived
created: 2026-12-18
updated: 2026-12-19
archived_at: 2026-12-19T16:27:07Z
---

## Notes

GitHub 658 (https://github.com/drpc1/printo-kids/issues/658). Dwie uwagi z grania w kartę „Od najmniejszego” na ekranie (US-46): (1) dziecko nie ma jak się dowiedzieć, że układa od najmniejszego, a nie od największego (widok gry bez tekstu); (2) ✓ działa dopiero po ruszeniu każdego rzędu (`canCheck`: `moved.every(Boolean)`), a `row-already-ordered` wyklucza rzędy już ułożone, więc ✓ zdradza, że żaden rząd nie był dobry.

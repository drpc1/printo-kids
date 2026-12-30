---
change_id: simple-icons-sheet
title: Rysunki zamiast 60 prostych ikon w Od najmniejszego i Który nie pasuje
status: new
created: 2026-12-29
updated: 2026-12-29
issue: null
archived_at: null
---

## Notes

Użytkowniczce nie podobają się proste, jednokolorowe ikony („Od najmniejszego” maluje całą ikonę kredką rzędu,
„Który nie pasuje” rysuje ją w stałych kolorach). Decyzje z 2026-12-29:

- Żadna ikona nie znika bez zamiennika; podmiana wszystkich 60 naraz, gdy będzie komplet.
- 40 ikon ma zamiennik wśród obecnych rysunków; pary z `zamienniki.ts` i `zamienniki.png` zatwierdzone.
- 20 brakujących rysunków powstaje w Gemini według `prompty-gemini.md`, ze wzorem `wzor-stylu.png`.

Dalej: wyciąć arkusze (`scripts/shadows-cutout.mjs`, grupa „karty”), pokazać kolor i czarną sylwetkę do akceptacji,
dopiero potem zmienić karty. Rysunki 40 par już są osobnym źródłem w „Od najmniejszego”, więc trzeba uważać na
powtórzenia tego samego rysunku na karcie.

---
change_id: feedback-forms
title: Formularze opinii we wszystkich językach
status: implementing
created: 2026-12-31
updated: 2027-01-01
archived_at: null
---

## Notes

Formularze są na koncie Google użytkowniczki. W repo są linki (`footer.feedbackUrl` w `src/i18n/messages/<język>/common.ts`), teksty i banery. Stan formularzy sprawdzony na żywo 2026-12-31 i porównany z `main` (18 kart).

Banery nie podają liczby kart, żeby nie zmieniać ich przy każdej nowej karcie. Źródła polskiego banera nie było w repo; `survey/` to wersja odtworzona z szablonu pozostałych języków.

## Do zrobienia w Google Forms

- [ ] Francuski: teksty z `../french-version/survey/form-texts.md`, baner `../french-version/survey/banner-fr.png`. Formularz jest, ale to kopia angielskiego z angielskimi tekstami.
- [ ] Portugalski: teksty z `../portuguese-version/survey/form-texts.md`, baner `../portuguese-version/survey/banner-pt.png`. Formularz jest, ale to kopia polskiego z polskimi tekstami.
- [ ] Angielski: baner `../english-version/survey/banner-en.png`; dopisać „Little Shop” (po „Graphic dictation”); „Pencil patterns” → „Pre-writing patterns”; „Who has more” → „Which has more”.
- [ ] Niemiecki: dopisać „Kaufladen” (po „Geld vergleichen”).
- [ ] Hiszpański: dopisać „La tiendecita” (po „Grafomotricidad”).
- [ ] Polski, od razu: baner `survey/banner-pl.png`; w opisie „a formularz jest anonimowy, chyba że podasz e-mail”; „w zależności od rodzaju karty” zamiast „o rodzaju”.
- [ ] Polski, przy wydaniu na produkcję: dopisać „Policz” (po „Od najmniejszego”) i „Sklepik” (po „Sekwencje”).

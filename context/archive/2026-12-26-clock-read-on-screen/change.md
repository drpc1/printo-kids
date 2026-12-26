---
change_id: clock-read-on-screen
title: Zegar w trybie Odczytaj na ekranie
status: archived
created: 2026-12-26
updated: 2026-12-27
issue: 697
archived_at: 2026-12-26T23:20:14Z
---

## Notes

S-78 w `context/foundation/roadmap.md`, kamień M-9. Dokumentacja (research, makieta, plan) powstała w nocy 2026-12-26 bez udziału użytkowniczki. 2026-12-26 użytkowniczka wybrała układ A z makiety. Przyjęte też rekomendacje 2–5 z „Otwartych pytań” i start fazy 1.

### Próba na telefonie, 2026-12-26

Użytkowniczka sprawdziła grę na telefonie i na komputerze. Wszystko działa, a w pionie wygląda dobrze. Uwagi:

1. „Gotowe” ma pokazywać strzałkę w prawo zamiast ↵, bo przenosi do następnego pola.
2. Pytanie: czy po wpisaniu godziny zaznaczenie ma samo przejść na minuty.
3. Pytanie: mały głośnik przy porze dnia („rano”, „w nocy”).
4. Telefon w poziomie: wszystko przyklejone do tarczy, a wyjście i głośnik daleko po lewej.
5. Komputer: tak samo źle, klawiatura przy prawej krawędzi.
6. Pytanie: strzałki do poprzedniej i następnej tarczy albo gesty.
7. Po obejrzeniu drugiej makiety: w pionie strzałki mają stać dalej od tarczy.

Propozycja jest w `makieta-2.html` (zrzuty `zrzuty/m2-*.png`). Użytkowniczka zatwierdziła ją 2026-12-26 („Tak, wdrażaj”). Wdrożenie to faza 4 planu.

Zasada dodana przy wdrożeniu: → jest nieaktywne w pustych minutach. Po „7” zaznaczenie samo przechodzi na minuty, więc dziecko, które z przyzwyczajenia stuknie →, przeskoczyłoby je.

### Próba na stagingu, 2026-12-27

Po scaleniu fazy 4 (GitHub 759) użytkowniczka dostała listę: układ na telefonie w poziomie i na komputerze, głośnik przy porze dnia (na iPhonie także w trakcie czytania polecenia), Safari na iPhonie i Chrome na Androidzie, próba z dzieckiem. Odpowiedź: „Wszystko działa”, bez uwag i bez szczegółów poszczególnych prób. Na tej podstawie odhaczone są 2.6, 3.4, 3.5, 4.5 i 4.6. Punkt 2.6 dotyczył pierwszej makiety; układ poziomy zastąpiła potem `makieta-2.html`.

Poza tą zmianą zostaje przejrzenie tekstów niemieckich przez kogoś, kto zna ten język.

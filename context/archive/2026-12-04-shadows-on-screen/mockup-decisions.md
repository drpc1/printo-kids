# Decyzje z makiety kreski „Cieni” (2026-12-06)

Makieta: `public/mockup-shadows.html` (PR #546), generowana skryptem `mockup.mts` z prawdziwych kart generatora, 25 na poziom. Rozstrzyga PRD Open Questions 27. Reguły w obowiązującym brzmieniu stoją w PRD US-48; tu zostaje historia wyboru.

## Wybrane

| Pytanie                      | Decyzja                                                                              | Dlaczego                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Stuknięcie połączonej kropki | Wariant A: bez zaznaczenia zdejmuje kreskę od razu                                   | Prostsze niż kreska czekająca na przeniesienie; dziecko widzi skutek jednego stuknięcia. |
| Kolor i grubość kreski       | Jeden kolor akcentu (`--primary`, zielony), kreska gruba (ok. 2,8 jednostki planszy) | Spójna z obwódką „Który nie pasuje”, dobrze widoczna na telefonie.                       |
| Zły wynik                    | Zła kreska bordowa (`--destructive`), dobra para nie jest pokazana                   | Ten sam kolor błędu co ramki na innych kartach po zmianie „wrong-mark-destructive”.      |
| Pole stuknięcia              | Obrazek albo kropka: cała połowa rzędu                                               | Dziecko stuka w to, na co patrzy; w poziomie przy 6 parach daje 56 px.                   |
| Makieta                      | Usunięta z `public/` w fazie 3; `mockup.mts` trafia do archiwum zmiany               | Nic tymczasowego na prod.                                                                |

## Odrzucone

- Wariant B „przenieś”: stuknięcie połączonej kropki ją zaznacza, kreska zostaje, stuknięcie po drugiej stronie przenosi kreskę, drugie stuknięcie tej samej kropki zdejmuje. Więcej stanów do zrozumienia dla dziecka 4–6 lat.
- Czarna kreska „ołówek” jak na kartce: słabo widoczna na tle cieni.
- Inna kredka dla każdej pary: pomaga przy krzyżujących się kreskach, ale kolor nic nie znaczy i miesza się z kolorami obrazków.
- Cienka kreska: trudno ją zobaczyć i trafić wzrokiem na telefonie.
- Samo trzęsienie planszy przy złym wyniku: nie mówi, która kreska jest zła.
- Pole stuknięcia tylko przy kropce: w poziomie na `phone-360` przy 6 parach poniżej 56 px.

## Pomiary z makiety

- Telefon w pionie, 6 par: pole stuknięcia (połowa rzędu) ok. 148 × 103 px.
- Telefon w poziomie 740 × 360, 6 par: rząd dokładnie 56 px, bez przewijania; stąd rzędy bez odstępów i pole na całą wysokość rzędu. Liczby potwierdza spec układu w fazie 3.

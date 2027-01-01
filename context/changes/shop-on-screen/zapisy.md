# Propozycje zapisów w PRD, roadmapie i glosariuszu

Faza 1 wpisała je do dokumentów. Numery sprawdzone ponownie 2027-01-02 na `main` (0400ffd3) przy scaleniu: US-60, US-61, FR-073 i FR-074 zajął „Brakujący element”, więc gra ma US-62, FR-075, S-84 i MS-11.

## PRD

### US-62: Rodzic daje dziecku kartę „Sklepik” do rozwiązania na ekranie

- **Given** rodzic wygenerował kartę „Sklepik”
- **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
- **Then** dziecko łączy dwoma stuknięciami każdy towar z kupką, która jest tyle warta, sprawdza ✓, a za dobre rozwiązanie chwali je postać

#### Acceptance Criteria

- „Rozwiąż na ekranie” jest na wszystkich czterech poziomach i w każdej walucie. Gra pokazuje kartę z paska: te same towary, ceny, kupki i kolejność co na kartce.
- W pionie metka z ceną stoi pod towarem, żeby zostało miejsce na kreski, a w poziomie (układ `play-wide`: telefon i tablet obrócone, komputer) obok towaru, jak na kartce. Obrót w trakcie gry zostawia kreski. Cena jest zapisana jak w języku strony.
- Towary są zawsze w kolorze. Pieniądze idą za przełącznikiem „Kolory”: wyłączone to czarny kontur, włączone to kolorowe pieniądze.
- Kreska działa jak w „Cieniach” (US-48): towar, metka albo kropka, potem kupka albo jej kropka (albo odwrotnie); zaznaczenie, zdejmowanie kreski, przejmowanie kropki i gumka tak samo. Pole stuknięcia ma co najmniej 56 px.
- ✓ jest aktywny, gdy każdy towar ma kreskę. Sprawdzenie porównuje pary z odpowiedzią karty (US-57); złe kreski są bordowe, bez pokazania dobrej pary.
- „Nowa karta” po pochwale ma ten sam poziom, walutę i kolory.
- Wiersz karty na stronie „Jak to działa” wspomina o ekranie.

### FR-075 (sekcja „Karty na ekranie”)

- FR-075: Rodzic może dać dziecku kartę „Sklepik” do rozwiązania na ekranie: dziecko łączy dwoma stuknięciami towar z ceną z kupką pieniędzy, która jest dokładnie tyle warta, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Priority: must-have
  > Socrates: Counter-argument considered: po złym sprawdzeniu dziecko może zamienić dwie bordowe kreski bez liczenia. Resolution: kept; tak samo działają „Cienie” i „Zegar”, a próba z dzieckiem sprawdzi, czy liczy.

### Business Logic „Karty na ekranie”

- Akapit „Kierunek”: „W M-9 dochodzą Zegar w trybie Odczytaj (US-53), „Policz” (US-56) i „Sklepik” (US-62)”.
- „Pozostałe karty na ekranie (US-44–US-53, US-56, US-62)”.
- Tabela odpowiedzi: `| Sklepik | kreska z kropki towaru do kropki kupki, jak w „Cieniach” | każdy towar ma kreskę | nie dotyczy (bez palety) |`
- Zdanie o złej kresce: „a w „Cieniach”, „Zegarze” (Połącz) i „Sklepiku” bordową złą kreską”.
- Tabela głośnika: `| Sklepik | z kartki: „Ile zapłacisz? Połącz cenę z potrzebnymi pieniędzmi.” |`
- Tag „Interaktywna”: na liście kart dochodzą „Policz” (dziś go brakuje) i „Sklepik”.

### Inne miejsca

- `## Non-Goals`, wpis o „Sklepiku”: „do druku (US-57–US-58, FR-070–FR-071; S-82) i na ekranie (US-62, FR-075; S-84)”, a z listy wyłączeń znika „wersji na ekranie”.
- `## Non-Goals`, wpis o M-8, i „Po MVP”, „Kolejne karty na ekranie”: do kart ekranowych M-9 dochodzi „Sklepik” (US-62).
- Open Questions 34, dopisane zdanie: „Na ekranie (US-62): czy na telefonie da się odczytać monety Poziomów 3–4 (ok. 22–25 px) i czy dziecko liczy, a nie zamienia bordowe kreski.”
- `prd-index.md`: „Sklepik” i US-62 w wierszu „Karty na ekranie”.

## Roadmapa

- `MS-11: Karta „Sklepik” na ekranie (decyzja użytkowniczki 2026-12-31; US-62, FR-075; bez issue).`
- „Intent”: „„Policz” i „Sklepik” do druku i na ekranie oraz „Brakujący element” i „Znajdź różnice” do druku”, a liczba kart rośnie z pięciu na sześć.
- Strumień F: ``| F | Karta „Sklepik” | `S-82` → `S-84` | Wersja na ekranie nie czeka na wydruk próbny S-82. |``; znika „Tylko do druku”.
- Wiersz w „At a glance” i w tabeli zgłoszeń: `S-84`, `shop-on-screen`, zależność od S-82, stan `in-progress`.

### S-84: Karta „Sklepik” na ekranie

- **Outcome:** Dziecko widzi na ekranie kartę „Sklepik” z paska rodzica, łączy dwoma stuknięciami każdy towar z kupką, która jest tyle warta, i sprawdza ✓; złe kreski są bordowe bez dobrej pary, po dobrym sprawdzeniu chwali postać, potem nowa karta z tymi samymi ustawieniami; głośnik czyta zdanie polecenia, gra niczego nie zapisuje; karta ma tag „Interaktywna”.
- **Change ID:** shop-on-screen
- **PRD refs:** MS-11, US-62, FR-075, Business Logic „Karty na ekranie” i „Karta „Sklepik””
- **Prerequisites:** S-82 (karta i strona są na `main`)
- **Parallel with:** S-73, S-74, S-75, S-76, S-77, S-58, S-78, S-81, S-83
- **Blockers:** —
- **Unknowns:**
  - Czy monety Poziomów 3–4 da się odczytać na telefonie 360 px (PRD Open Questions 34). — Owner: user. Block: no.
- **Risk:** Najwięcej elementów w rzędzie ze wszystkich gier z kreską; małe pieniądze na telefonie. Makieta mieści je bez przewijania, a czytelność rozstrzyga próba.
- **Status:** in-progress

## Glosariusz (`context/domain/glossary/karty-na-ekranie.md`)

- „Kreska”, „Zaznaczona kropka”, „Zła kreska”: dopisać „Sklepik” (kropka towaru i kropka kupki; w kodzie strony `good` i `pile`). Nowych pojęć nie ma.

# Historia kart z Business Logic PRD

Zdania i akapity usunięte albo skrócone w sekcjach Business Logic `context/foundation/prd.md`: daty decyzji, pomiary makiet, dawne liczby, hedging potwierdzony wydrukiem. Tekst usunięty jest słowo w słowo; pod nim, co zostało w PRD. Reguły obowiązujące są w PRD.

## Karta kodowania

**Było:**

> Długość drogi wydłużyła użytkowniczka po pierwszej makiecie (2026-11-17: było 4–6, 6–9, 9–13, 13–18).

**Jest:** (usunięte)

**Było:**

> Pola przykładu (pomysł użytkowniczki 2026-11-17) to

**Jest:** „Pola przykładu to”

**Było:**

> Makieta: na 300 kart Poziom 1 potrzebował średnio 47 losowań kratki (ok. 2 ms na kartę), Poziom 4 średnio ok. 2400 (ok. 0,2 s); plan może celować metą w daleki punkt, żeby losowań było mniej.

**Jest:** (usunięte)

**Było:**

> Tryb nie zależy od poziomu (decyzja 2026-11-17). Domyślny tryb Zapisz to decyzja 2026-11-17. Każdy wiersz listy trybów ma nazwę i pół zdania o tym, co robi dziecko: Zapisz „dziecko zapisuje drogę”, Wykonaj „dziecko idzie za strzałkami”.

**Jest:** „Tryb nie zależy od poziomu; domyślny jest Zapisz. Opisy w liście trybów: Zapisz „dziecko zapisuje drogę”, Wykonaj „dziecko idzie za strzałkami”.”

**Było:**

> Wartości są startowe i zostają potwierdzone na wydruku (Open Questions 18).

**Jest:** „Wartości potwierdził wydruk (Open Questions 18).”

## Karta „Zegar”

**Było:**

> Na Poziomie 2 dziecko zwykle myli się na wskazówce godzinowej przy wpół do, bo stoi między liczbami; jeśli wydruk pokaże, że to za trudne, wpół do może przejść bliżej kwadransów.

**Jest:** (usunięte)

**Było:**

> Wartości potwierdził wydruk 2026-11-16 w Safari, Chrome iOS i Brave iOS oraz próba z dzieckiem: liczby i wskazówki są czytelne, godzina mieści się w kratkach, a wskazówki da się dorysować; wartości startowe zostają bez zmian.

**Jest:** „Wartości potwierdził wydruk i próba z dzieckiem (2026-11-16).”

**Było:**

> Makieta (2026-11-16, `context/changes/clock-card/mockup.mts`, zaakceptowana):

**Jest:** „Układ (makieta zaakceptowana 2026-11-16):”

**Było:**

> także w trybie Dorysuj. Wartości są startowe i zostają potwierdzone na wydruku.

**Jest:** „także w trybie Dorysuj.”

## Katalog szablonów obiektów

**Było:**

> Od 2026-10-25 (S-21) katalog ma 22 obiekty z tabeli poniżej, od 2026-10-30 (GH #118) 24, od 2026-10-30 (GH #124) 26, od 2026-10-31 (GH #198) 34, od 2026-11-14 (GH #369) 40, od 2026-11-23 (S-54) 45; wcześniej miał trzy: rakieta, robot, truskawka.

**Jest:** „Katalog ma 45 obiektów (tabela poniżej).”

**Było:**

> Kategoria „Boże Narodzenie” ma okno dat (GitHub 369, 2026-11-14): pasek pokazuje ją od 1.12 do 6.01 włącznie (do 2026-11-29 od 15.11) według daty lokalnej urządzenia, ustalonej przy wejściu na stronę; okno przechodzi przez Nowy Rok. Okno steruje tylko listą na pasku i tym, jak pasek czyta zapamiętaną kategorię (poza oknem „Boże Narodzenie” czyta się jako „Wszystkie”); „Wszystkie” zawsze losuje z pełnego katalogu, także poza oknem, bo „Skopiuj obrazek” sprawdza kartę i koloruje ją względem pełnego katalogu. Sześć nowych obiektów z szablonów ma tylko tę kategorię; choinka (Przyroda) i gwiazda (Kształty) mają dwie, a renifer (kształt dyktanda) Boże Narodzenie i Zwierzęta. Bałwanek w kolorach ma szary korpus, czarny kapelusz i pomarańczowy nos; piernik ma czarne oczy i czerwony uśmiech. Odpadły po makiecie: świeca i rękawiczka (nieczytelne). Pory roku i inne święta (Wielkanoc, Mikołajki) zostają poza tym kawałkiem, na tym samym mechanizmie okna.

**Jest:** „Kategorie „Boże Narodzenie” (1.12–6.01, okno przechodzi przez Nowy Rok) i „Zima” (1.12–29.02, w roku nieprzestępnym do 28.02) mają okno dat: pasek pokazuje je według daty lokalnej urządzenia, ustalonej przy wejściu na stronę. Okno steruje tylko listą na pasku i tym, jak pasek czyta zapamiętaną kategorię (poza oknem czyta się ją jako „Wszystkie”); „Wszystkie” zawsze losuje z pełnego katalogu, także…”

**Było:**

> Lista jest startowa; obiekt, który nie daje się narysować czytelnie w połowie 4×12, zastępuje inny obiekt tej samej kategorii. Sezonowa kategoria „Boże Narodzenie” weszła w GitHub 369; pory roku i „Morze” czekają na więcej obiektów. Szerokie obiekty (motyl, korona) odpadły z listy startowej; korona nie weszła też do „Kształty” (GitHub 198), bo jest szeroka i niska. Kotwica (Kosmos i maszyny) i lizak (Jedzenie) dochodzą 2026-10-30 (GitHub 124): oba pionowe i symetryczne lewo–prawo; cukierek w papierku odpadł, bo jest szeroki i niski. GitHub 124 dokłada też kolejne warianty części istniejącym obiektom, najpierw tym, którym nonogram lub dyktando odrzuca najwięcej wariantów. Po makiecie z 2026-10-25 lody w rożku zastąpiły marchewka i ananas, a namiot wieżowiec: oba były nieczytelne w połowie 4×12. Królik doszedł jako piąte zwierzę, zapas dla nonogramu i dyktanda.

**Jest:** „Lista jest startowa; obiekt, który nie daje się narysować czytelnie w połowie 4×12, zastępuje inny obiekt tej samej kategorii. Szerokie obiekty (motyl, korona) nie wchodzą, bo nie spełniają warunków pasowania do katalogu wyżej. Kolejne warianty części dokładamy najpierw obiektom, którym nonogram lub dyktando odrzuca najwięcej wariantów. Kategoria „Morze” i kolejne pory roku czekają na więcej obiek…”

## Karta dyktanda graficznego

**Było:**

> Kształty dyktanda biorą też udział w karcie „Skopiuj obrazek” (S-55, 2026-11-21, makieta w `context/changes/copy-drawing-asymmetric-shapes/`). Z tego powodu każdy kształt ma kolorowy rysunek, a kilka kształtów dostało nowe rysunki, wspólne dla obu kart: renifer ma krótszy tułów i dłuższe nogi (13×19), ciężarówka na średnim i trudnym ma proporcje łatwej, helikopter na średnim jest narysowany jak trudny (wirnik, kabina, ogon, płoza), dinozaur ma dłuższy ogon opadający do ziemi, a skarpeta ma prosty tył, piętę bez wystawania i dłuższą stopę.

**Jest:** „Kształty dyktanda biorą też udział w karcie „Skopiuj obrazek” (S-55), więc każdy kształt ma kolorowy rysunek wspólny dla obu kart (kredka w każdej kratce, jak w szablonach).”

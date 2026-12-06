# Frame: więcej obiektów „Wiosny” (makiety)

## Zakres

1. Obiekty z szablonów (połowa 4×12, 6×15, 9×24, symetria lewo–prawo): **kurczak w skorupce**, **zajączek** (z przodu, jajko na brzuchu), **żonkil**, **motyl** (pionowo, ciało na osi; Zwierzęta + Wiosna).
2. Kształty dyktanda i „Skopiuj obrazek” (łatwy / średni / trudny, z kolorowym rysunkiem): **jaskółka**, **żaba na liściu**, **kurczak**. Kategorie: Wiosna + Zwierzęta.

Poza zakresem: kod produktu, PRD, glosariusz, „Jak to działa” (po zatwierdzeniu).

## Wyniki sprawdzenia reguł (`check-mockup.mts`, 0 błędów)

Każdy zestaw części: poprawna karta symetrii, obrys zewnętrzny w jednym kawałku bez styku rogiem, nonogram łatwy/średni/trudny, obrazki wszystkie różne. Kształty: poprawny obrys w obu odbiciach, w limicie poleceń. Pełny wynik: `mockup-measure.txt` (generowany skryptem).

- Motyl 9×24: nonogram trudny jednoznaczny tylko dla 18 z 60 zestawów (reszta odpada); wystarczy, ale to najsłabszy pod tym względem.
- Zajączek i motyl dają w dyktandzie 2–3 różne obrysy na rozmiar (kurczak w skorupce 3–6); warianty części to w dużej mierze dziury i kolory.

## Motyl

Wcześniej odpadł jako szeroki i niski. Wersja pionowa (8×12, 12×15, 18×24, skrzydła nad i pod, czułki) spełnia reguły katalogu; czy jest czytelny w czerni w 4×12, ocenia użytkowniczka. Zamiennik, jeśli odpadnie: pszczółka albo gniazdo z jajkami.

## Do oceny (otwarte)

- Żaba: najmniej czytelna sylwetka (bryła z dwoma wypustkami i liściem); kolory żaba zielona, liść żółty, usta czerwone.
- Skorupka kurczaka jest szara (jedyna „biała” kredka to brak koloru).
- Kolory i wariant jajka na brzuchu zajączka.

## Pliki

`build-drawings.mts` → `mockup-drawings.json` (obiekty), `build-shapes.mts` → `shapes*.json` (kształty), `check-mockup.mts`, `render-preview.mts` → `preview-4x12.png`, `preview-6x15.png`, `preview-9x24.png`, `preview-shapes.png`.
Uruchamianie: `node --experimental-strip-types context/changes/seasons-spring-more-objects/<skrypt>.mts` z katalogu głównego repo.

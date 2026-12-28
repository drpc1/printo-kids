# Wersja francuska (S-76, GitHub 704) — plan

## Overview

Rodzic wybiera francuski, używa całej aplikacji po francusku, drukuje każdy z 16 rodzajów kart po francusku na jednej stronie A4, a głośnik w grze czyta po francusku. Plan idzie wzorem niemieckiego, hiszpańskiego i portugalskiego. Dokładniej opisuje to, co po francusku jest inne: twardą spację przed znakami, napis „Départ” w kółku startu, pory dnia i dwa tony zwracania się.

**Cztery warunki, których plan nie omija:**

1. **Faza 3 niemieckiego jest na `main`.** Zmienia rejestr, słowniki, waluty i głosy. Plan zakłada, że jest scalona.
2. **Wspólna faza 2 hiszpańskiego i portugalskiego jest na `main`.** Daje funkcję, która dobiera rozmiar napisu w kółku startu, i klucz `sheet.zegar.partOfDay.smallHours` na godziny 0–4. Plan zakłada, że jest scalona. Potrzebują jej fazy 2 i 3.
3. **Fazy 3 języków idą po kolei: niemiecki, hiszpański, portugalski, francuski.** Zmieniają te same pliki, więc nigdy równolegle.
4. **Tłumaczenie musi sprawdzić osoba znająca francuski z Francji** (GitHub 704). Do tego czasu francuski działa lokalnie i na stagingu, a na produkcji daje 404.

Faza 1 zmienia tylko dokumenty, więc może ruszyć przed spełnieniem warunków 1–3.

## Założenia

Plan powstał bez rozmowy. Tam, gdzie skill zadałby pytanie, przyjęta jest rekomendacja. Prawdziwe wybory są w „Otwartych pytaniach”.

- **Wariant: Francja**, zgodnie z roadmapą.
- **Wpis w rejestrze**: `id: "fr"`, `tag: "fr-FR"`, `hreflang: "fr"`, `nativeName: "Français"`.
- **Jedna twarda spacja, U+00A0**, przed `? ! : ;` i `€` oraz wewnątrz « ». Wąska (U+202F) byłaby staranniejsza, ale to drugi niewidoczny znak do pilnowania. W kodzie zapisana jako `\u00a0`, żeby było ją widać.
- **O dziecku** piszemy „l’enfant”. Bez „tout seul / toute seule”; zamiast nich „sans aide” („bez pomocy”).
- **Podpis przed kształtami sudoku** to „Avec” („Z”), bez dwukropka. „Utilise :” („Użyj:”) się nie mieści.
- **Zegar cyfrowy** zostaje „7:30”, choć po francusku pisze się „7 h 30”.
- **Reguła głosu się nie zmienia**: urządzenie przed siecią, potem region, potem płeć.
- **Decyzja użytkowniczki z 2026-12-26**: kolejne języki ruszają bez zamkniętego S-72, a wydania na produkcję nie ma, dopóki nie powstaną.
- **Teksty francuskie w planie i researchu to szkic agenta**, niesprawdzony przez osobę znającą francuski.
- Każda faza to osobny PR do `main`, z `/10x-impl-review` przed PR-em.
- Research i przegląd planu zrobione bez subagentów. Skrótu `plan-brief.md` nie ma, tak jak w trzech poprzednich planach.
- Numery linii dotyczą commita 8b6abc38.

## Current State Analysis

Szczegóły i źródła są w `research.md`. To, co wspólne dla języków, jest w researchu niemieckim.

- Mechanizm na wiele języków jest na `main`: przełącznik z listą, testy po całym rejestrze, arkusz, smoke i e2e z parametrem języka.
- Każde z 24 poleceń ma w szkicu wersję, która przechodzi istniejące testy układu.
- Euro ma obrazki i poziomy, więc fazy walutowej nie potrzeba.
- Cztery komponenty paska mają dwukropek wpisany w kod, a łamanie dymka gubi twardą spację.

### Key Discoveries:

- **Twarda spacja psuje dwa istniejące testy.** `breakSentence` (`src/lib/sheet/speech.ts:99`) dzieli po `\s+` i skleja zwykłą spacją. Dzielenie tylko po zwykłej spacji to naprawia i łamie zdania w tych samych miejscach.
- **„Départ” wychodzi poza wnętrze kółka o 0,5–0,9 mm** (Segoe UI), mimo doboru rozmiaru z fazy 2 hiszpańskiego i portugalskiego. Tamten test tego nie pokaże, bo liczy 0,52 na literę, a „Départ” ma naprawdę 0,54.
- **Dwa polecenia mają 1–2 znaki zapasu**: „Od najmniejszego” i Szlaczki na Poziomie 3.
- **`barButton` w `tests/e2e/english-cards.spec.ts:18-20` nie znajdzie „Niveau : 3”.** Playwright zamienia twardą spację na stronie na zwykłą, więc wyrażenie z U+00A0 nie pasuje do niczego.
- **Elizja psuje szablony**: „de {name}” daje „profil de Anna” zamiast „d’Anna”.
- **`one` obejmuje 0 i 1**, a test kompletności wymaga też formy `many`.
- **Głosy z Francji są** w Chrome na komputerze i na fabrycznym iPhonie (lista Readium, niesprawdzone na urządzeniach).

## Desired End State

- `/fr/` i każda strona karty pod `/fr/<karta>` mają cały interfejs po francusku, `lang="fr-FR"` i `hreflang="fr"`.
- Każda karta, poziom i tryb drukuje się po francusku na jednej stronie A4 z marginesem 10 mm, z postacią, bez niej i z własnym obrazkiem.
- Przed `? ! : ;` i `€` stoi twarda spacja, na stronie i na kartce. Żadna linia nie zaczyna się od takiego znaku.
- Napis startu mieści się w kółku Kodowania na każdym poziomie, na kartce i na ekranie, w prawdziwej pogrubionej czcionce.
- Przy 24 h słowo pod tarczą pasuje do godziny, także przy 1:00–3:59.
- „Kto ma więcej” bez profilu startuje w euro.
- Głośnik na `/fr/…` czyta francuskie polecenie głosem francuskim, z Francji, gdy urządzenie taki ma u siebie. Bez głosu francuskiego przycisku nie ma.
- Osoba znająca francuski z Francji przejrzała wszystkie teksty, a jej poprawki są w słowniku.
- Produkcja podaje `/fr/…`. Kartki i strony po polsku, angielsku i niemiecku wyglądają jak przed zmianą.

## What We're NOT Doing

- Mechanizmu na wiele języków, funkcji rozmiaru napisu w kółku i klucza na godziny 0–4. To warunki wstępne.
- Wersji kanadyjskiej, belgijskiej ani szwajcarskiej i osobnego adresu dla regionu.
- Wąskiej twardej spacji (U+202F).
- Zmiany kolejności głosów ani ukrywania głośnika przy głosie z Kanady, chyba że użytkowniczka wybierze inaczej (pytanie 5).
- Zmiany godzin, które losuje zegar, i zapisu „7:30”.
- Zmiany znaków działań na krzyżówce (pytanie 11). Dotyczy wszystkich języków.
- Okien świąt według kalendarza Francji (pytanie 10).
- Przetłumaczonych adresów, wykrywania języka przeglądarki i nagranych poleceń (S-77).
- Nowych postaci, obiektów ani poziomów.

## Implementation Approach

Najpierw zapadają decyzje o tekstach drukowanych, bo zależą od nich układ, miniatury i testy. Potem zmiany w typografii, jeszcze bez nowego języka, więc łatwo sprawdzić, że w pozostałych nic się nie zmieniło. Dopiero wtedy wchodzi cały język naraz.

| Faza | Co daje                                            | Zależy od                                   |
| ---- | -------------------------------------------------- | ------------------------------------------- |
| 1    | przyjęte teksty drukowane i czytane, zasady        | nic; pytania 1–4 rozstrzygnięte             |
| 2    | twarda spacja, dwukropek ze słownika, kółko startu | faza 1, wspólna faza 2 S-74 i S-75          |
| 3    | francuski na stagingu                              | faza 2, fazy 3 S-73, S-74 i S-75, pytanie 5 |
| 4    | e2e, smoke, próbny druk                            | faza 3                                      |
| 5    | poprawki osoby znającej francuski                  | faza 4, pytanie 6                           |
| 6    | produkcja i dokumenty                              | faza 5, pytania 7–9, decyzja o wydaniu      |

**Szacunek czasu:** nie podaję go. Zależy od osoby sprawdzającej, próbnych wydruków i trzech poprzednich języków.

## Critical Implementation Details

- **Faza 2 nie idzie równolegle z żadną fazą 3** (niemiecki, hiszpański, portugalski). Dodaje klucz do słownika każdego języka z rejestru, a fazy 3 dodają całe słowniki. Równolegle dałoby to czerwony test kompletności po scaleniu.
- **Typy wymagają wpisu dla każdego języka z rejestru** także w `PAGE_VOICE` (`tests/e2e/speech-mock.ts:40`). Bez niego `npx astro check` jest czerwony już w fazie 3.
- **Dyktando i Kodowanie w Zapisz muszą zajmować dwie linie** bez postaci, a reszta poza sudoku jedną (`src/lib/plain-instruction-cards.test.ts:19-20`). Tekst za krótki też daje czerwony test.
- **ESLint zgłasza prawdziwy znak U+00A0** w szablonie i komentarzu, a w zwykłym napisie go przepuszcza. Dlatego zapis `\u00a0` obowiązuje wszędzie.
- **`\b` nie widzi granicy przy literze z akcentem** („Éloïse”) ani w „VivienneMultilingual”. „Aurélie” z osobnym znakiem akcentu nie pasuje do wzorca z „é”. Każdą taką nazwę pokrywa test.

## Otwarte pytania

Pytania 1–4 są rozstrzygnięte. Przy pozostałych jest rekomendacja, którą plan przyjmuje, dopóki nie zapadnie inna decyzja użytkowniczki.

**Rozstrzygnięte przez użytkowniczkę 2026-12-26 (faza 1 może ruszyć)**

1. **Dwa tony.** Do dziecka „tu” („ty”), do rodzica „vous” („Pan/Pani”), a na przyciskach bezokolicznik („Imprimer”, „Drukować”). Nazwy kart czyta rodzic, więc nie mają trybu rozkazującego na „tu”.
2. **Nazwy kart:**

   | Karta                  | Nazwa                        | Znaczenie                  |
   | ---------------------- | ---------------------------- | -------------------------- |
   | Cienie                 | Les ombres                   | Cienie                     |
   | Dyktando graficzne     | Dessin fléché                | Rysunek ze strzałkami      |
   | Kodowanie              | Déplacements codés           | Zakodowane ruchy           |
   | Krzyżówka matematyczna | Calculs croisés              | Skrzyżowane działania      |
   | Kto ma więcej          | Comparer des sommes d’argent | Porównywanie kwot          |
   | Który nie pasuje       | L’intrus                     | Intruz                     |
   | Labirynt               | Labyrinthe                   | Labirynt                   |
   | Labirynt liczbowy      | Labyrinthe des nombres       | Labirynt liczb             |
   | Nonogram               | Nonogramme                   | Nonogram                   |
   | Od najmniejszego       | Ranger par taille            | Układanie według wielkości |
   | Sekwencje              | Suites logiques              | Ciągi logiczne             |
   | Skopiuj obrazek        | Dessin sur quadrillage       | Rysunek na kratce          |
   | Sudoku                 | Sudoku                       | Sudoku                     |
   | Symetria               | Symétrie                     | Symetria                   |
   | Szlaczki               | Graphisme et frises          | Ćwiczenia ręki i szlaczki  |
   | Zegar                  | Lire l’heure                 | Odczytywanie godziny       |

   Pięć z nich zastąpiło pierwsze propozycje z `research.md`, punkt 9, po opinii drugiego AI: Comparer des sommes d’argent, L’intrus, Ranger par taille, Dessin sur quadrillage, Graphisme et frises. Faza 1 mierzy je w kolumnie katalogu na 360 px.

3. **Słowo na start: „Départ”** („Start”), w parze z „Arrivée” („Meta”), z czcionką w kółku Kodowania mniejszą o 7–11%.
4. **Zegar 24 h**: „le matin” (rano), „l’après-midi” (po południu), „le soir” (wieczorem), „la nuit” (w nocy, także przy 1:00–3:59).

Te teksty dalej ma sprawdzić osoba znająca francuski z Francji.

**Przed fazą 3**

5. **Co ma robić głośnik, gdy urządzenie ma tylko głos kanadyjski?** To powinien być rzadki przypadek. Rekomendacja: czytać nim, tak jak angielski czyta głosem amerykańskim. Druga możliwość: ukryć głośnik, ale wtedy dziecko, które nie czyta, zostaje bez polecenia.

**Przed fazą 5**

6. **Kto sprawdzi francuski?** Potrzebna osoba z Francji, najlepiej rodzic albo nauczyciel przedszkola. Rekomendacja: poszukać jej już teraz, bo przyda się też przy tekstach z fazy 1.

**Przed fazą 6**

7. **Czy przygotujesz francuski formularz opinii?** Rekomendacja: tak, kopia angielskiego. Do tego czasu stopka prowadzi do angielskiego.
8. **Dane wydawcy strony (mentions légales).** Francuskie prawo wymaga ich od wydawców stron. Nie wiem, czy obejmuje darmową stronę prowadzoną z Polski. Rekomendacja: zapytać prawnika razem z niemieckim Impressum i portugalskim odpowiednikiem. Podanie danych ujawnia je publicznie, więc to Twoja decyzja.
9. **Kiedy włączyć na produkcji?** Rekomendacja: gdy przegląd z fazy 5 jest zamknięty, a Ty uznasz, że języków jest dość na wydanie (Twoja decyzja z 2026-12-26).

**Bez terminu**

10. **Święta.** We Francji Dzień Matki zwykle wypada po oknie postaci, a Dzień Babci i Dziadka zawsze poza nim. Dzień Ojca się mieści. Rekomendacja: okna zostają, a kalendarze krajów to osobna pozycja w roadmapie.
11. **Znaki działań.** Karta drukuje mnożenie jako „·” i dzielenie jako „:”, a francuska szkoła pisze „×” i „÷”. Rekomendacja: osobna zmiana dla wszystkich języków, po głosie osób sprawdzających.

## Do ponownego sprawdzenia przed fazą 1

Dla fazy 1 ważne są: klucz na godziny 0–4, próbne wydruki, S-79 i liczba tekstów. Całą listę przejdź jeszcze raz przed fazą 2 i przed fazą 3, gdy tamte zmiany będą na `main`.

- **Wspólna faza 2 S-74 i S-75**: nazwa i miejsce funkcji rozmiaru napisu, szacunek na literę (plan: 0,52), próg w teście (plan: 90%). Jeśli liczy już 0,55 albo prawdziwą szerokość, punkt 3 fazy 2 sprowadza się do sprawdzenia „Départ”.
- **Klucz `sheet.zegar.partOfDay.smallHours`**: czy jest i czy używa go też Odczytaj na ekranie (`src/components/ClockReadPlayBoard.tsx:241`) oraz `tests/e2e/clock-read-on-screen-layout.spec.ts:172`. Obu miejsc nie wymieniają plany S-74 i S-75.
- **Faza 3 niemieckiego**: rozmiar paczki wobec progu 5% gzip. Jeśli próg został przekroczony, osobna zmiana „ładowanie jednego słownika” wchodzi przed fazą 3 tego planu.
- **Fazy 3 S-74 i S-75**: kształt `DEFAULT_CURRENCY`, `GENDER_NAMES`, `TRANSLATIONS`, `PAGE_VOICE` i `REVIEWS`, test miniatury labiryntu.
- **Dwukropek na pasku**: czy któraś z tych zmian nie przeniosła go już do słownika.
- **Próbne wydruki angielskiego i niemieckiego**: czy limity w znakach się potwierdziły. Szkic francuski ma miejsca z zapasem 1–2 znaków.
- **S-77 (nagrania)**: jeśli weszło, faza 3 potrzebuje też francuskich nagrań albo jawnego zapasu.
- **Kategorie liczby mnogiej w Node 22** z `.nvmrc`. Research mierzył w Node 24.
- **S-79 („Policz”)**: nowa karta to nowe polecenie do zmierzenia i 17. miniatura.
- **Liczba tekstów** (dziś 414) i **numery linii** w tym planie i w researchu.

---

## Phase 1: Teksty drukowane i czytane: pomiar i decyzje

### Overview

Pełny szkic poleceń, napisów na kartce i zdań głośnika, z pomiarem i podglądem. Wynikiem są przyjęte teksty w `context/changes/french-version/decisions.md`. Kod aplikacji się nie zmienia.

### Changes Required:

#### 1. Szkic i pomiar

**File**: `context/changes/french-version/print-fit/` (szkic, raport, podgląd i skrypt pomiaru)

**Intent**: Rozwinąć szkic z `research.md` do wszystkich tekstów, które widać na kartce albo słychać: klucze `sheet.*` razem ze słowem na godziny 0–4, `speech.*`, 16 nazw kart i 5 umiejętności. Przy najciaśniejszych dać 2–3 warianty.

**Contract**:

- Wzorem jest `context/changes/portuguese-version/print-fit/`. Pomiar woła funkcje z kodu, a nie ich kopię.
- Raport podaje dla każdego klucza limit, długość, zapas i najgorszy przypadek postaci. Sprawdza, że dyktando i Kodowanie w Zapisz mają dwie linie.
- Twarda spacja jest w szkicu od początku i liczy się jak litera.
- Kółko startu na Poziomach 1–4 i na planszy gry jest mierzone prawdziwą szerokością pogrubionego słowa w przeglądarce (Segoe UI i Arial), a nie szacunkiem. Funkcja z fazy 2 S-74 i S-75 nie jest do tego potrzebna.
- Polecenie ma najwyżej dwa zdania, bez skrótów z kropką. Zdanie głośnika nie ma cyfr ani znaków `< > = … →`, a kończy się kropką lub pytajnikiem.
- Zdania głośnika do labiryntu liczbowego mają też wariant bez „et ainsi de suite” („i tak dalej”), które może brzmieć sztucznie na głos, np. „Compte de deux en deux, du départ à l’arrivée.” („Licz co dwa, od startu do mety”).
- Podgląd pokazuje przy każdym tekście znaczenie po polsku. Skrypt musi przechodzić typy, bo `astro check` obejmuje `context/`.

#### 2. Zasady języka

**File**: `context/changes/french-version/decisions.md`

**Intent**: Zapisać zasady, zanim powstanie reszta słownika.

**Contract**:

- Do dziecka (`sheet.*` i `speech.*`) „tu” w trybie rozkazującym. Do rodzica (reszta) „vous”, a na przyciskach bezokolicznik.
- Typografia: `\u00a0` przed `? ! : ; €` i wewnątrz « »; apostrof U+2019; wielkie litery z akcentem („École”, „Écris”); nazwy i nagłówki wielką literą tylko na początku.
- Polecenia na kartce bez cudzysłowów, bo zdanie kończące się „? »” rozpadłoby się na dwie linie.
- Parametry nigdy po „de”, „le”, „la”, „que”: „Supprimer le profil « {name} » ?”, „Enregistré pour {name}”.
- Nazwy poziomów zgadzają się z „niveau”: facile, moyen, difficile.
- Dziecko to „l’enfant”, bez słów z rodzajem dziecka.
- Słownictwo do potwierdzenia: fiche (karta), quadrillage (kratka), case (pole), ligne, colonne, bloc, départ, arrivée, aiguille (wskazówka), écran, fichier, imprimer, „8 Mo” (8 MB).
- Nazwy kart, słowo startu i pory dnia według rozstrzygnięć 2–4 z „Otwartych pytań”.

#### 3. Wybór

**File**: `context/changes/french-version/decisions.md`

**Intent**: Nazwy kart, słowo startu i pory dnia są już wybrane. Użytkowniczka wybiera warianty najciaśniejszych poleceń, a osoba znająca francuski, jeśli już jest, sprawdza te teksty przed zbudowaniem miniatur.

**Contract**: Tabela: klucz, wybrany tekst, znaczenie po polsku, zapas, kto przyjął (rola, bez imienia, bo repo jest publiczne) i kiedy. Bez osoby sprawdzającej teksty dostają status „do sprawdzenia”. Następne fazy mogą wtedy ruszyć, z ryzykiem ponownego budowania miniatur.

### Success Criteria:

#### Automated Verification:

- Pomiar obejmuje wszystkie klucze `sheet.*` i `speech.*`, nazwy kart i umiejętności, a każdy wybrany tekst mieści się w limicie
- Typy skryptu i podglądu: `npx astro check`

#### Manual Verification:

- Użytkowniczka wybrała nazwy kart, słowo startu, pory dnia i warianty najciaśniejszych poleceń
- Osoba znająca francuski z Francji sprawdziła teksty drukowane i czytane albo mają one w `decisions.md` status „do sprawdzenia”

**Implementation Note**: Zrób `/10x-impl-review` przed PR-em. Zatrzymaj się po podglądzie i nie zaczynaj fazy 2 bez decyzji użytkowniczki.

---

## Phase 2: Twarda spacja, dwukropek ze słownika i kółko startu

### Overview

Trzy małe zmiany, które przygotowują miejsce na francuski. Nowego języka jeszcze nie ma. Strony i kartki w istniejących językach wyglądają tak samo, z jednym wyjątkiem opisanym w punkcie 3.

### Changes Required:

#### 1. Twarda spacja w dymku i w linii

**File**: `src/lib/sheet/speech.ts`, `src/lib/sheet/speech.test.ts`

**Intent**: Łamanie zdania nie może gubić twardej spacji ani łamać w jej miejscu.

**Contract**: `breakSentence` i `instructionLines` dzielą tylko po zwykłej spacji. Teksty w istniejących językach łamią się tak samo. Nowe testy na sztucznych zdaniach: twarda spacja zostaje w wyniku, a żadna linia nie zaczyna się od `:` ani `?`.

#### 2. Dwukropek na przyciskach paska

**File**: `src/components/LevelChoice.tsx`, `CharacterChoiceControl.tsx`, `SudokuChoice.tsx`, `WorksheetGenerator.tsx`, słowniki wszystkich języków z rejestru, `tests/e2e/english-cards.spec.ts`

**Intent**: Znak po nazwie ustawienia jest częścią tłumaczenia, więc przechodzi do słownika.

**Contract**:

- Nowy klucz `bar.choiceLabel` obok istniejącego `bar.choiceName`. W dzisiejszych językach ma wartość „{label}:”.
- Żaden komponent nie dopisuje dwukropka do przetłumaczonego tekstu. Sprawdza to jednorazowe wyszukanie w `src/components`, `src/layouts` i `src/pages`, z wynikiem w opisie PR.
- `barButton` buduje wyrażenie z `bar.choiceName` w języku testu i zamienia U+00A0 na zwykłą spację.

#### 3. „Départ” w kółku startu

**File**: funkcja rozmiaru napisu z fazy 2 S-74 i S-75 (według ich planu `src/lib/coding/layout.ts`) i jej test

**Intent**: Szacunek ma być bezpieczny dla prawdziwej szerokości pogrubionych słów, żeby „Départ” nie wchodził na obwódkę.

**Contract**:

- Funkcja liczy w kółku 0,55 wielkości czcionki na literę zamiast 0,52. Dymek i linia bez postaci zostają przy swoich szacunkach.
- „Start” zostaje przy dzisiejszym rozmiarze na każdym poziomie, więc polski, angielski i niemiecki się nie zmieniają.
- Słowa sześcioliterowe dostają 89–93% dzisiejszej czcionki. Dotyczy to też „Inicio” i „Início”, które maleją o ok. 5 punktów procentowych. To jedyna zmiana w innych językach. Miniatura Kodowania zawsze ma kółko (`scripts/build-thumbnails.mjs:1063-1067`), więc po hiszpańsku i portugalsku buduje się od nowa.
- Próg w teście schodzi z 90% na 85%. Słowo siedmioliterowe dalej go nie przechodzi.
- Test ma stałą z prawdziwą szerokością „Départ” z fazy 1 i sprawdza, że słowo mieści się we wnętrzu kółka.

### Success Criteria:

#### Automated Verification:

- Łamanie z twardą spacją, dwukropek i kółko startu: `npm test`
- Typy, lint, zależności i build: `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- `npm run thumbnails` nie zmienia miniatur poza Kodowaniem po hiszpańsku i portugalsku, jeśli te języki są już w rejestrze
- E2E stron kart, paska i Kodowania na projektach CI

#### Manual Verification:

- Pasek z ustawieniami i Kodowanie bez postaci po polsku i angielsku wyglądają jak przed zmianą

**Implementation Note**: Po zielonej weryfikacji automatycznej zrób `/10x-impl-review`, a potem poczekaj na potwierdzenie ręczne użytkowniczki.

---

## Phase 3: Francuski w rejestrze

### Overview

Cały słownik, waluta, głos, miniatury i wpis w rejestrze w jednym PR, bo stan pośredni nie przechodzi testów. Po fazie francuski działa na stagingu jako język w przygotowaniu.

### Changes Required:

#### 1. Słowniki

**File**: `src/i18n/messages/fr.ts`, `fr-pages.ts`, `src/i18n/messages/fr/*.ts` (te same moduły co `en`), `src/i18n/dictionaries.ts`, `src/i18n/page-text.ts`

**Intent**: Pełny szkic wszystkich tekstów według zasad z fazy 1.

**Contract**:

- Te same moduły, klucze i parametry co polski. Teksty tylko dla markupu `.astro` w słowniku stron.
- `levels.sudoku.blanks` ma formy `one`, `many` i `other`, każda z `{count}` i `{total}`. `one` musi brzmieć dobrze także dla 0.
- `bar.choiceLabel`, `bar.choiceName` i klucze kończące się dwukropkiem mają `\u00a0` przed nim. `money.list.eur` to „{values}\u00a0€”.
- `footer.feedbackUrl` według pytania 7; do tego czasu angielski formularz.

#### 2. Test typografii

**File**: nowy test obok `src/i18n/messages.test.ts`, dopisany do skryptu `test` w `package.json`

**Intent**: Twardej spacji nie widać ani w edytorze, ani w arkuszu dla osoby sprawdzającej, więc pilnuje jej test.

**Contract**: W obu słownikach francuskich: przed `? ! ; : » €` i po « stoi U+00A0; nie ma U+202F, prostego apostrofu ani prostego cudzysłowu. Wyjątki to adresy URL i dwukropek między cyframi. Test ma być raz zobaczony czerwony na zepsutym tekście.

#### 3. Rejestr

**File**: `src/i18n/languages.ts`, `src/i18n/languages.test.ts`

**Intent**: Dodać francuski jako język w przygotowaniu.

**Contract**: `{ id: "fr", tag: "fr-FR", hreflang: "fr", nativeName: "Français", inProduction: false }`, na końcu listy.

#### 4. Waluta

**File**: `src/lib/money/currencies.ts`, `currencies.test.ts`

**Intent**: Bez profilu i zapamiętanych parametrów `/fr/money` startuje w euro.

**Contract**: `DEFAULT_CURRENCY.fr = "eur"`. Zapisana waluta wygrywa.

#### 5. Głos

**File**: `src/lib/play/speech-voice.ts`, `speech-voice.test.ts`, `screen-instructions.test.ts`, `tests/e2e/speech-mock.ts`

**Intent**: Dopisać nazwy głosów i oczekiwane zdania gier.

**Contract**: Kandydaci z `research.md`, punkt 8. Reguła wyboru bez zmian. Jeśli w pytaniu 5 wygra ukrycie głośnika, francuski dostaje w rejestrze znacznik „tylko głos z tego regionu”, a pozostałe języki działają jak dziś. Testy na prawdziwych nazwach:

- Thomas (fr-FR) przed Amélie (fr-CA), w obu kolejnościach listy; Marie przed Thomasem.
- Hortense przed Paulem, także w pisowni „Hortence”; Denise przed Henri.
- „VivienneMultilingual” jest rozpoznana jako głos kobiecy, a „RemyMultilingual” jako męski.
- „Aurélie” w obu zapisach akcentu i „Éloïse” są rozpoznane.
- Tylko Amélie (fr-CA): wynik według pytania 5. Kanadyjski głos z urządzenia wygrywa z sieciowym „Google français”.
- `PAGE_VOICE` w `tests/e2e/speech-mock.ts` dostaje głos `fr-FR`, bo typ wymaga wpisu dla każdego języka.

#### 6. Miniatury

**File**: `public/thumbnails/fr/*.svg`

**Intent**: Po jednej miniaturze każdej karty z francuskim poleceniem, „Kto ma więcej” w euro.

**Contract**: `npm run thumbnails` nie zmienia zestawów pozostałych języków. Test miniatury labiryntu rozpoznaje „Arrivée”.

#### 7. Rozmiar paczki

**File**: wynik w opisie PR

**Intent**: Sprawdzić, ile kosztuje kolejny słownik.

**Contract**: Porównanie `npm run build` przed i po dla `paths.*.js`, `/maze` i `/how-it-works`, w bajtach i gzip. Próg 5% gzip na `/maze` i sposób postępowania są takie jak w fazie 3 planu niemieckiego.

### Success Criteria:

#### Automated Verification:

- Kompletność słownika, typografia, dopasowanie druku, waluta i głos: `npm test`
- Typy, lint, zależności i build: `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- Miniatury pozostałych języków bez zmian po `npm run thumbnails`
- Istniejące e2e na projektach CI
- Rozmiar paczki przed i po zapisany w PR

#### Manual Verification:

- `/fr/`, `/fr/how-it-works` i trzy strony kart na telefonie 360 px i komputerze: nic nie wystaje
- Lista sześciu języków w przełączniku mieści się na 360 px i na niskim telefonie
- Pozostałe języki wyglądają jak przed fazą

**Implementation Note**: Po zielonej weryfikacji automatycznej zrób `/10x-impl-review`, a potem poczekaj na potwierdzenie ręczne użytkowniczki.

---

## Phase 4: Sprawdzenie w przeglądarce i na papierze

### Overview

Francuski przechodzi te same sprawdzenia co pozostałe języki: e2e, smoke i próbny wydruk każdej karty.

### Changes Required:

#### 1. E2E

**File**: `tests/e2e/translations.ts` i specyfikacje, które z niego korzystają

**Intent**: Dopisać `fr` do wspólnych testów, bez kopiowania plików.

**Contract**:

- Każda karta na `/fr/<karta>`: Generuj, zmiana poziomu, Drukuj, okno ponownego druku, francuskie polecenie na kartce.
- Resztki innych języków: lista dla `fr` nie zawiera słowa „profil”, bo jest też francuskie. Szuka resztek polskich i angielskich.
- Tekst ze słownika trafia do wyrażenia regularnego dopiero po zamianie U+00A0 na zwykłą spację.
- Druk to jedna strona A4 z marginesem 10 mm dla najciaśniejszych kart i dla Kodowania bez postaci.
- `/fr/money` startuje w euro, a zapisana waluta zostaje.
- Gry na ekranie: głośnik czyta francuskie zdanie głosem `fr-FR`. Osobny przypadek z samym głosem `fr-CA` sprawdza wynik pytania 5. Bez głosu francuskiego przycisku nie ma.
- Katalog na 360 px: tytuły, tagi i chipy nie wychodzą poza kolumnę.
- Każdy nowy test ma być raz zobaczony czerwony na zepsutym kodzie.

#### 2. Smoke

**File**: `scripts/smoke.mjs`

**Intent**: Dopisać `/fr/` do listy języków.

**Contract**: Zdanie katalogu, `lang="fr-FR"` i każda strona karty z `/fr/`.

#### 3. Próbny wydruk

**File**: wynik w `context/changes/french-version/decisions.md`

**Intent**: Potwierdzić szacunek na papierze.

**Contract**: 16 kart w Chrome z postacią i bez, najciaśniejsze także z własnym obrazkiem. Zegar z 24 h i godziną 1–3 oraz 23. Kodowanie bez postaci na Poziomach 1–4. „Od najmniejszego”, Szlaczki na Poziomie 3 i Kodowanie bez postaci w Safari, Chrome iOS i Brave iOS, każda przeglądarka osobno (`lessons.md`), bo telefon ma inną czcionkę.

### Success Criteria:

#### Automated Verification:

- Pełne e2e na projektach CI, z `fr` w tabeli języków
- Smoke zielony na `npm run preview`
- `npm test`, `npx astro check`, `npm run lint`

#### Manual Verification:

- 16 kart po francusku w Chrome: jedna strona A4, margines 10 mm, tekst w dymku, w linii i w kółku startu
- Trzy najciaśniejsze karty w Safari, Chrome iOS i Brave iOS
- Głośnik na iPhonie i Androidzie czyta na `/fr/<karta>` po francusku, drugie stuknięcie przerywa; zanotowany region głosu

**Implementation Note**: Po zielonej weryfikacji automatycznej zrób `/10x-impl-review`, a potem poczekaj na wydruki i telefony użytkowniczki.

---

## Phase 5: Przegląd osoby znającej francuski

### Overview

Człowiek, który zna francuski z Francji, czyta wszystkie teksty w arkuszu i na stagingu. Bez tej fazy nie ma fazy 6.

### Changes Required:

#### 1. Materiał do przeglądu

**File**: `scripts/translation-review.mjs` (wpis `fr` w `REVIEWS`), `context/changes/french-version/translation-review.md`

**Intent**: Dać osobie sprawdzającej wszystko w jednym miejscu, bez znajomości kodu i polskiego.

**Contract**: Tabela: klucz, polski, angielski, francuski, gdzie widać i adres strony. Przy tekstach drukowanych limit znaków. Dopisek, że twardych spacji pilnuje test, bo w tabeli ich nie widać. Osobna lista pytań:

- Czy pory dnia przy 1:00–3:59, 19:00–20:59 i 23:00 brzmią naturalnie dla sześciolatka?
- Czy „Départ” i „Arrivée” są jasne w labiryncie i w Kodowaniu?
- Czy nazwy kart są zrozumiałe dla rodzica, zwłaszcza „Déplacements codés” i „Graphisme et frises”? Czy lepiej „Dessin fléché” czy „Dessin codé”, „Nonogramme” czy „Logimage”?
- Czy „et ainsi de suite” brzmi naturalnie, gdy dziecko słyszy je z głośnika?
- Czy „7:30” na zegarze cyfrowym jest do przyjęcia, skoro pisze się „7 h 30”?
- Jak dziecko w szkole zapisuje mnożenie i dzielenie?
- Czy „Avec” przed kształtami sudoku jest zrozumiałe bez dwukropka?
- Czy „vous” do rodzica i „tu” do dziecka są dobrane dobrze?

Repo jest publiczne, więc w pliku nie ma imienia ani kontaktu tej osoby.

#### 2. Poprawki

**File**: `src/i18n/messages/fr/*.ts`, `src/lib/play/screen-instructions.test.ts`, `public/thumbnails/fr/`

**Intent**: Wprowadzić poprawki i zbudować od nowa to, co od nich zależy.

**Contract**: Po zmianie polecenia: test dopasowania, test typografii, miniatury, tabela zdań głośnika i arkusz. Polecenie, które po poprawce się nie mieści, wraca do osoby sprawdzającej z limitem znaków, a nie jest skracane po cichu. Zmiana najciaśniejszej karty wymaga ponownego wydruku.

### Success Criteria:

#### Automated Verification:

- `npm test`, `npx astro check`, `npm run lint`, `npm run build` po poprawkach
- E2E z `fr` na projektach CI
- Arkusz i miniatury zgodne ze słownikiem po ponownym zbudowaniu

#### Manual Verification:

- Osoba znająca francuski z Francji przeczytała cały arkusz i przeszła staging, a jej poprawki są w słowniku
- Użytkowniczka przyjęła wersję francuską

**Implementation Note**: Zrób `/10x-impl-review` przed PR-em. Przegląd agenta nie zastępuje osoby. Jeśli jej nie ma, zmiana czeka, a francuski zostaje na stagingu.

---

## Phase 6: Produkcja i dokumenty

### Overview

Jedna flaga włącza francuski na produkcji, a dokumenty opisują nowy język.

### Changes Required:

#### 1. Flaga

**File**: `src/i18n/languages.ts` i testy stanu produkcji

**Intent**: Włączyć francuski po zamkniętej fazie 5.

**Contract**: `inProduction: true` dla `fr`. Test bramki produkcji zostaje.

#### 2. Dokumenty

**File**: `AGENTS.md`, `context/foundation/prd.md`, `context/foundation/prd-index.md`, `context/domain/glossary/`, `context/foundation/test-plan.md`, `.github/PULL_REQUEST_TEMPLATE/release.md`, `context/foundation/roadmap.md`

**Intent**: Zapisać regułę w mocy, bez historii.

**Contract**:

- PRD „Wersje językowe” i FR-065: francuski (`fr-FR`), waluta, pory dnia, znaki interpunkcji ze słownika.
- `release.md`: `/fr/maze` na stagingu i produkcji, głośnik po francusku.
- Roadmapa: okna świąt według kraju obejmują Francję. Status S-76 zmienia `/10x-archive`.

#### 3. Wydanie

**File**: PR `main` → `prod` według `release.md`

**Intent**: Wydać francuski, gdy użytkowniczka zdecyduje o wydaniu języków.

**Contract**: Merge commit i tag według AGENTS.md. Wycofanie to `inProduction: false` w poprawce na `prod`: adresy `/fr/…` dają wtedy 404, a zapamiętany język nikogo nie zablokuje, bo alias przenosi tylko na języki dostępne na hoście.

### Success Criteria:

#### Automated Verification:

- `npm test`, `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- Pełne e2e na projektach CI i smoke na `npm run preview`

#### Manual Verification:

- Pytania 7–9 mają odpowiedź użytkowniczki
- Staging na telefonie i komputerze według listy wydania
- Po wydaniu `/fr/` i `/fr/maze` działają na produkcji, a `hreflang` wymienia `fr`

**Implementation Note**: `/10x-impl-review` przed PR-em. Wydanie i jego termin należą do użytkowniczki.

---

## Testing Strategy

### Unit Tests:

- Łamanie: twarda spacja zostaje, linia nie zaczyna się od znaku interpunkcji, istniejące teksty łamią się tak samo.
- Kółko startu: „Start” bez zmiany, prawdziwa szerokość „Départ”, sztuczne słowa po 6 i 7 liter.
- Typografia: oba słowniki francuskie, z wyjątkami dla adresów i godzin.
- Kompletność: te same klucze i parametry co w polskim, formy `one`, `many`, `other`.
- Druk: dymek każdej postaci i własnego obrazka, linia bez postaci, podpis sudoku.
- Głos: region, płeć, urządzenie przed siecią, nazwy z akcentem i „Multilingual”.

### Integration Tests:

- Wspólne specyfikacje z tabelą języków: karty, druk, gra, waluta, katalog, przełącznik.

### Manual Testing Steps:

1. Na telefonie 360 px wybierz „Français” z listy i przejdź katalog, „Jak to działa” oraz trzy karty.
2. Sprawdź na pasku karty odstęp przed dwukropkiem („Niveau : 3”). Po polsku go nie ma.
3. Wydrukuj „Od najmniejszego”, Szlaczki na Poziomie 3 i nonogram: z postacią, bez niej i z własnym obrazkiem.
4. Wydrukuj Kodowanie bez postaci na Poziomach 1–4 i sprawdź napis w kółku.
5. Włącz 24 h w zegarze i generuj, aż trafi się godzina 1–3 i 23. Sprawdź słowa.
6. Na `/fr/money` bez profilu sprawdź euro. Z profilem zapisanym na „zł” sprawdź złote.
7. Na iPhonie i Androidzie stuknij głośnik w grze i posłuchaj, z jakiego kraju jest głos.
8. Wróć na polski i angielski i sprawdź, że nic się nie zmieniło.

## Performance Considerations

Francuski to szósty słownik. Dziś każda wyspa ładuje słowniki wszystkich języków, więc próg 5% może paść wcześniej, przy którymś z poprzednich. Decyduje pomiar w ich fazach 3. Miniatury to ok. 0,7 MB w repo; przeglądarka pobiera tylko zestaw języka strony.

## Migration Notes

- Profile, ustawienia i ostatnie parametry się nie zmieniają. Id zostają polskie.
- Zapamiętany język przyjmuje nową wartość `fr`. Stare wartości działają dalej.
- Nowych danych na serwerze ani ciasteczek nie ma.

## References

- Research: `context/changes/french-version/research.md`
- Wzorzec: `context/changes/german-version/plan.md`, fazy 3–6
- Wspólna faza 2: `context/changes/spanish-version/plan.md`, `context/changes/portuguese-version/plan.md`
- Dwa tony i skrypt pomiaru: `context/changes/portuguese-version/decisions.md`, `print-fit/`
- Decyzje F-04: `context/archive/2026-12-21-i18n-foundation/decisions.md`
- Roadmapa: `context/foundation/roadmap.md`, S-76
- GitHub 704

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Teksty drukowane i czytane: pomiar i decyzje

#### Automated

- [x] 1.1 Pomiar obejmuje wszystkie klucze `sheet.*` i `speech.*`, nazwy kart i umiejętności, a każdy wybrany tekst mieści się w limicie — 79deea18
- [x] 1.2 Typy skryptu i podglądu: `npx astro check` — 79deea18

#### Manual

- [x] 1.3 Użytkowniczka wybrała nazwy kart, słowo startu, pory dnia i warianty najciaśniejszych poleceń — 79deea18
- [x] 1.4 Osoba znająca francuski z Francji sprawdziła teksty drukowane i czytane albo mają one w `decisions.md` status „do sprawdzenia” — 79deea18

### Phase 2: Twarda spacja, dwukropek ze słownika i kółko startu

#### Automated

- [x] 2.1 Łamanie z twardą spacją, dwukropek i kółko startu: `npm test` — a865d067
- [x] 2.2 Typy, lint, zależności i build: `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build` — a865d067
- [x] 2.3 `npm run thumbnails` nie zmienia miniatur poza Kodowaniem po hiszpańsku i portugalsku, jeśli te języki są już w rejestrze — a865d067
- [x] 2.4 E2E stron kart, paska i Kodowania na projektach CI — a865d067

#### Manual

- [x] 2.5 Pasek z ustawieniami i Kodowanie bez postaci po polsku i angielsku wyglądają jak przed zmianą — a865d067

### Phase 3: Francuski w rejestrze

#### Automated

- [x] 3.1 Kompletność słownika, typografia, dopasowanie druku, waluta i głos: `npm test` — bd4ad7e1
- [x] 3.2 Typy, lint, zależności i build: `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build` — bd4ad7e1
- [x] 3.3 Miniatury pozostałych języków bez zmian po `npm run thumbnails` — bd4ad7e1
- [x] 3.4 Istniejące e2e na projektach CI — bd4ad7e1
- [x] 3.5 Rozmiar paczki przed i po zapisany w PR — bd4ad7e1

#### Manual

- [x] 3.6 `/fr/`, `/fr/how-it-works` i trzy strony kart na telefonie 360 px i komputerze: nic nie wystaje — bd4ad7e1
- [x] 3.7 Lista sześciu języków w przełączniku mieści się na 360 px i na niskim telefonie — bd4ad7e1
- [x] 3.8 Pozostałe języki wyglądają jak przed fazą — bd4ad7e1

### Phase 4: Sprawdzenie w przeglądarce i na papierze

#### Automated

- [x] 4.1 Pełne e2e na projektach CI, z `fr` w tabeli języków — 69033a75
- [x] 4.2 Smoke zielony na `npm run preview` — 69033a75
- [x] 4.3 `npm test`, `npx astro check`, `npm run lint` — 69033a75

#### Manual

- [x] 4.4 16 kart po francusku w Chrome: jedna strona A4, margines 10 mm, tekst w dymku, w linii i w kółku startu — 69033a75
- [x] 4.5 Trzy najciaśniejsze karty w Safari, Chrome iOS i Brave iOS — 69033a75
- [x] 4.6 Głośnik na iPhonie i Androidzie czyta na `/fr/<karta>` po francusku, drugie stuknięcie przerywa; zanotowany region głosu — 69033a75

### Phase 5: Przegląd osoby znającej francuski

#### Automated

- [ ] 5.1 `npm test`, `npx astro check`, `npm run lint`, `npm run build` po poprawkach
- [ ] 5.2 E2E z `fr` na projektach CI
- [ ] 5.3 Arkusz i miniatury zgodne ze słownikiem po ponownym zbudowaniu

#### Manual

- [ ] 5.4 Osoba znająca francuski z Francji przeczytała cały arkusz i przeszła staging, a jej poprawki są w słowniku
- [ ] 5.5 Użytkowniczka przyjęła wersję francuską

### Phase 6: Produkcja i dokumenty

#### Automated

- [ ] 6.1 `npm test`, `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- [ ] 6.2 Pełne e2e na projektach CI i smoke na `npm run preview`

#### Manual

- [ ] 6.3 Pytania 7–9 mają odpowiedź użytkowniczki
- [ ] 6.4 Staging na telefonie i komputerze według listy wydania
- [ ] 6.5 Po wydaniu `/fr/` i `/fr/maze` działają na produkcji, a `hreflang` wymienia `fr`

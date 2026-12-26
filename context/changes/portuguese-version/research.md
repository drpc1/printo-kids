---
date: 2026-12-26T01:05:00+01:00
researcher: Claude (Opus 5.6)
git_commit: 8362788febced0edd5699ef65a9a31554cbbb690
branch: claude/musing-robinson-52464b
repository: drpc1/printo-kids
topic: "S-75 portuguese-version: co różni portugalski europejski od niemieckiego na mechanizmie F-04 i wzorcu S-72"
tags: [research, i18n, portuguese, print, speech, clock, plural, S-75]
status: complete
last_updated: 2026-12-26
last_updated_by: Claude (Opus 5.6)
---

# Research: wersja portugalska (S-75, GitHub 703)

**Git Commit**: 8362788f (merge PR 738) · **Branch**: claude/musing-robinson-52464b · **Repository**: drpc1/printo-kids

Ten dokument opisuje tylko to, czym portugalski różni się od niemieckiego. Wspólne ustalenia (rejestr, adresy, przełącznik, słownik, limity druku, miniatury, testy, smoke, arkusz przeglądu) są w researchu niemieckim: `git show claude/german-version-plan:context/changes/german-version/research.md`. Numery linii i liczby dotyczą commita 8362788f, czyli stanu przed zamknięciem S-72. Research zrobiony bez subagentów i bez rozmowy z użytkowniczką.

**Wszystkie portugalskie teksty w tym dokumencie to szkic agenta. Nie sprawdziła ich osoba znająca portugalski.**

## Research Question

Czego portugalski z Portugalii wymaga inaczej niż niemiecki: tag i `hreflang`, głos i jego region, waluta, liczba mnoga, pory dnia, zwrot do rodzica, limity poleceń, nazwy kart?

## Summary

1. **Głos jest największą różnicą.** Chrome na komputerze ma według listy Readium tylko głos brazylijski. Rodzic bez portugalskiego głosu w systemie usłyszy europejskie zdanie z wymową brazylijską.
2. **Potrzebne są dwa tony.** Do dziecka „tu”, do rodzica trzecia osoba bez słowa „você”. Niemiecki i hiszpański mogą mieć jeden ton.
3. **Druk: krótkie wersje się mieszczą, dosłowne nie.** Dosłowne tłumaczenia trzech poleceń przekraczają limit: krzyżówka, nonogram i „Od najmniejszego”. Każde ma krótszą wersję, która przechodzi istniejące testy układu.
4. **Napis startu nie mieści się w kółku Kodowania.** Kółko mieści z szacunku 5 liter. „Início” ma 6, a „Partida” 7. Żaden test tego nie pilnuje.
5. **Cztery słowa pory dnia nie wystarczają.** Przy 1:xx–3:xx mówi się „da madrugada” albo „da manhã”, a przy 23:xx „da noite”. Kod ma dla nich jedno słowo.
6. **Liczba mnoga ma trzy formy**: `one`, `many`, `other`. Tag musi być `pt-PT`, bo sam `pt` ma brazylijską regułę dla zera.
7. **Trzeba pilnować odmiany brazylijskiej.** Agent i narzędzia łatwo piszą po brazylijsku, a testy tego nie wykryją.

## Detailed Findings

### 1. Tag i `hreflang`

- Wpis: `id: "pt"`, `tag: "pt-PT"`, `hreflang: "pt"`, `nativeName: "Português"`, `inProduction: false`. Typ wpisu: `src/i18n/languages.ts:3-12`.
- Tag `pt-PT` steruje regionem głosu, `Intl` i `<html lang>`. Skrócenie go do `pt` zmienia zachowanie w dwóch miejscach: znika pierwszeństwo głosu z Portugalii (`src/lib/play/speech-voice.ts:71-76`), a `Intl.PluralRules` wybiera formę `one` także dla 0.
- `hreflang="pt"` pokaże stronę też szukającym z Brazylii. Google pozwala podać sam kod języka ([Google Search Central](https://developers.google.com/search/docs/specialty/international/localized-versions)). Wersji brazylijskiej nie ma, więc to jedyna portugalska strona. Angielski robi tak samo: tag `en-GB`, `hreflang="en"`.
- `ListFormat` dla `pt-PT` daje „1 €, 2 € e 5 €”. Sortowanie stawia litery z akcentem przy ich podstawach (sprawdzone w Node 24).

### 2. Głos

Reguła `pickVoice` (`src/lib/play/speech-voice.ts:68-85`): najpierw głos z urządzenia, w tej puli region taga, potem płeć. Wynik uruchomienia tej funkcji z tagiem `pt-PT`:

| Głosy na urządzeniu                                        | Wybór                      |
| ---------------------------------------------------------- | -------------------------- |
| iPhone: Luciana (pt-BR) i Joana (pt-PT)                    | Joana                      |
| tylko „Google português do Brasil” (pt-BR), sieciowy       | ten głos                   |
| Maria (pt-BR) z urządzenia i Raquel (pt-PT) sieciowa, Edge | Maria                      |
| żaden portugalski, jest hiszpański                         | brak głosu, brak przycisku |

- **Tylko głos brazylijski**: głośnik jest i czyta z wymową brazylijską. Na liście Readium jedyny portugalski głos Chrome na komputerze to „Google português do Brasil”, więc ten przypadek nie jest rzadki. Po hiszpańsku Chrome ma głos z Hiszpanii.
- **Głos z urządzenia wygrywa z sieciowym**, nawet gdy jest z Brazylii. Zmiana tej kolejności wysyłałaby zdanie do usługi głosu, choć urządzenie umie je przeczytać. To pogorszyłoby prywatność opisaną w `AGENTS.md`.
- Możliwości: zostawić regułę (tak działa angielski) albo dla `pt` nie pokazywać głośnika bez głosu z Portugalii. Druga możliwość zabiera polecenie dziecku, które nie czyta. Nagrane polecenia (S-77) usuwają problem.
- **Nazwy głosów** z listy Readium ([pt.json](https://raw.githubusercontent.com/readium/speech/main/json/pt.json), odczyt 2026-12-26), niesprawdzone na urządzeniach:
  - kobiece, Portugalia: Raquel (Edge), Helia (Windows), Joana i Catarina (Apple);
  - męskie, Portugalia: Duarte (Edge), Joaquim (Apple);
  - kobiece, Brazylia: Francisca, Thalita (Edge), Maria (Windows), Luciana, Fernanda (Apple), „Google português do Brasil” (Chrome);
  - męskie, Brazylia: Antonio (Edge), Daniel (Windows), Felipe (Apple).
- Pułapki wyrażeń regularnych: nazwa Edge to „ThalitaMultilingual”, więc `\bthalita\b` do niej nie pasuje. `\b` nie widzi też granicy przy literze z akcentem na początku lub końcu nazwy.

### 3. Waluta

- PRD ustala euro jako domyślne dla portugalskiego („Wersje językowe”, `context/foundation/prd.md:1701`). Obrazki i nominały euro są (`PIECES.eur`, `src/lib/money/currencies.ts`). Trzeba dopisać `DEFAULT_CURRENCY.pt` (linia 21).
- Znak stoi po liczbie, więc `money.list.eur` ma układ polski: „1, 2 e 5 €”.
- Pytanie do osoby sprawdzającej: znaki działań. Karta drukuje mnożenie jako „·” i dzielenie jako „:” (`src/lib/math-crossword/levels.ts:6`). Portugalskie dzieci mogą znać „×”.
- Zegar cyfrowy pokazuje „7:30” w każdym języku (decyzja F-04). W Portugalii pisze się też „7h30”. Reguła zostaje, a osoba sprawdzająca powinna o niej wiedzieć.

### 4. Liczba mnoga

- `Intl.PluralRules` (Node 24, ICU 78, CLDR 48):

| Tag     | Kategorie              | 0       | 1     | 2, 21   | 1 000 000 |
| ------- | ---------------------- | ------- | ----- | ------- | --------- |
| `pt-PT` | `one`, `many`, `other` | `other` | `one` | `other` | `many`    |
| `pt`    | `one`, `many`, `other` | `one`   | `one` | `other` | `many`    |
| `de-DE` | `one`, `other`         | `other` | `one` | `other` | `other`   |

- Klucz z formami jest jeden: `levels.sudoku.blanks`, a sudoku ma najwyżej 81 pól. Forma `many` nigdy się więc nie pokaże.
- `dictionaryProblems` wymaga każdej kategorii taga i zgłasza `plural-form-missing` bez `many` (`src/i18n/messages-check.ts:48-51`). Szkic: `one` „{count} casa vazia de {total}”, `other` „{count} casas vazias de {total}”, `many` „{count} de casas vazias de {total}”.
- Zbiór kategorii zależy od wersji ICU. Node 22.14.0 z `.nvmrc` nie był dostępny, więc wynik trzeba potwierdzić w CI.

### 5. Podział zdań i szerokość

- Portugalski nie ma „¿” ani „¡”. `instructionLines` (`src/lib/sheet/speech.ts:67-69`) działa bez uwag. Obowiązuje ten sam zakaz skrótów z kropką co po niemiecku.
- Szerokość liczy się z długości tekstu. Litery z akcentem i „ç” to po jednym znaku.

### 6. Pory dnia

- Karta z 24 h losuje godziny 1–3, 6–10, 13–16, 19–20 i 23 (`src/lib/clock/levels.ts:141-173`). Słowa są cztery: rano, po południu, wieczorem, w nocy.

| Godziny na karcie | Klucz dziś  | Szkic        | Uwaga                                                      |
| ----------------- | ----------- | ------------ | ---------------------------------------------------------- |
| 6–10              | `morning`   | da manhã     | bez wątpliwości                                            |
| 13–16             | `afternoon` | da tarde     | bez wątpliwości                                            |
| 19–20             | `evening`   | da noite     | źródła dają przy 19 także „sete da tarde”                  |
| 23                | `night`     | da noite     | bez wątpliwości                                            |
| 1–3               | `night`     | da madrugada | także „três da manhã”; w obu razach inne słowo niż przy 23 |

- Źródła są słabe: kursy językowe i słownik Collins ([elon.io](https://elon.io/grammar/portuguese-portugal/numbers/dates-and-time), [Portutalk](https://www.portutalk.com/blog/how-to-tell-time-in-portuguese), [Collins](https://grammar.collinsdictionary.com/portuguese-easy-learning/calendar-and-time)). Artykułu Ciberdúvidas nie znalazłem. Rozstrzyga osoba sprawdzająca.
- To samo słowo przy 19–20 i 23 nie psuje zadania. Dziecko musi tylko odróżnić godzinę od tej samej o 12 później, np. 7 od 19 i 1 od 13. „Da manhã” przy 1–3 też to spełnia.
- Rozdzielenie 23 i 1–3 wymaga piątego klucza, tak samo jak po hiszpańsku. Zakresy `PARTS_OF_DAY` muszą zostać, bo z nich wynikają `BORDER_HOURS`, czyli godziny, których generator nie losuje.
- Klucza używają trzy miejsca: `src/lib/clock/layout.ts:200`, `:243` i `src/components/ClockPlayBoard.tsx:107`. Równoległa zmiana S-78 może dodać czwarte.
- Szerokość: „da madrugada” ma 12 znaków (31,2 mm), mniej niż angielskie „in the afternoon” (41,6 mm). Test układu zegara przechodzi z tym słowem.

### 7. Zwrot do rodzica i dziecka

- W Portugalii widoczne „você” bywa odbierane jako niegrzeczne albo brazylijskie. FLiP zaleca stronom i instrukcjom trzecią osobę bez zaimka, a „tu” zostawia rodzinie i młodszym ([FLiP](https://www.flip.pt/Duvidas-Linguisticas/Duvida-Linguistica/DID/4037/), [Ciberdúvidas](https://ciberduvidas.iscte-iul.pt/consultorio/perguntas/formas-de-tratamento-pronomes-pessoais-e-possessivos/37895)). Wpis FLiP jest stary (ok. 2009).
- Wniosek: polecenia `sheet.*` i `speech.*` w „tu” („Completa”, „Segue”), teksty dla rodzica w trzeciej osobie („Escolha”) albo w bezokoliczniku na przyciskach („Imprimir”).
- Granica tonów pokrywa się z modułami słownika: `sheet` i zdania `speech.*` mówią do dziecka, reszta do rodzica. Wyjątki to nazwy dostępne i pytanie „Gra trwa. Wyjść?” w module `play`; mają ton rodzica.
- „The child” (decyzja 2026-12-24) to „a criança”: neutralne, bez kłopotu, który ma hiszpański. „Sozinho” (sam) ma rodzaj, a „sem ajuda” go omija.
- Portugalski nie odmienia przez przypadki, ale przyimek zlewa się z rodzajnikiem („da Ana”, „do Rui”). „Perfil de {name}” bez rodzajnika omija rodzaj imienia. Nazwa poziomu zgadza się z „nível”: „fácil”, „médio”, „difícil”.

### 8. Pisownia i słownictwo europejskie

- Pisownia po Porozumieniu ortograficznym 1990 („ação”, „correto”, „direção”). To założenie agenta: takiej pisowni uczy portugalska szkoła.
- Słowa, które różnią Portugalię od Brazylii i mogą trafić do aplikacji: ecrã (nie „tela”), telemóvel (nie „celular”), ficheiro (nie „arquivo”), Pai Natal (nie „Papai Noel”), peluche (nie „pelúcia”), „até à meta” (nie „até a meta”), „a criança está a jogar” (nie „está jogando”). To wiedza agenta, bez źródła, do potwierdzenia.
- Testy sprawdzają obecność tekstów, nie odmianę języka. Lista brazylijskich słów w e2e złapie tylko te, które ktoś wpisze.

### 9. Najciaśniejsze polecenia: szkic i pomiar

**Metoda.** Skrypt tymczasowy, niezacommitowany, podstawił szkic w pamięci pod słownik `en` i wywołał `allInstructions`, `layoutPlainInstruction` i `layoutSpeechBand` z własnym obrazkiem, czyli najwęższym dymkiem. Potem ze szkicem uruchomiono sześć istniejących plików testów: `speech`, `plain-instruction-cards`, `shape-list`, układ zegara, labiryntu liczbowego i labiryntu. Komplet 31 kluczy `sheet.*` w wersjach zalecanych przechodzi: 227 testów, 0 błędów. To szacunek z liczby liter, a nie wydruk.

| Polecenie                   | Limit           | Wersja dosłowna                                                          | Znaki  | Szkic, który się mieści                                 | Znaki | Zapas |
| --------------------------- | --------------- | ------------------------------------------------------------------------ | ------ | ------------------------------------------------------- | ----- | ----- |
| Krzyżówka                   | 54, jedna linia | Completa as palavras cruzadas. Lê as contas na horizontal e na vertical. | **72** | Completa as contas na horizontal e na vertical.         | 47    | 7     |
| Nonogram, średni i trudny   | 54, jedna linia | Pinta os quadrados segundo os números. O que se esconde?                 | **56** | Pinta segundo os números. O que se esconde?             | 43    | 11    |
| Od najmniejszego            | 58, jedna linia | Numera as imagens da mais pequena à maior. Usa números ou pontos.        | **65** | Numera do mais pequeno ao maior. Usa números ou pontos. | 55    | **3** |
| Kodowanie Zapisz, 1. zdanie | 52, linia dymka | Escreve com setas o caminho mais curto até à meta.                       | 50     | Desenha com setas o caminho mais curto até à meta.      | 50    | **2** |
| Sudoku, 2. zdanie           | 52, linia dymka | Não repitas nada em nenhuma linha, coluna ou bloco.                      | 51     | Nada se repete numa linha, coluna ou bloco.             | 43    | 9     |
| Szlaczki, Poziom 3          | 54, jedna linia | Passa por cima dos pontos e depois continua sem ajuda.                   | 54     | Segue os pontos e depois continua sem ajuda.            | 44    | 10    |
| Labirynt liczbowy, Poziom 6 | 58, jedna linia | Conta de 5 em 5: 5, 10, 15… desde a partida até à chegada.               | 58     | Conta de 5 em 5: 5, 10, 15… do início até à meta.       | 49    | 9     |
| Kodowanie Wykonaj           | 54, jedna linia | Segue as setas. Rodeia o quadrado a que chegaste.                        | 49     | Segue as setas. Rodeia a imagem a que chegas.           | 45    | 9     |
| Zegar Dorysuj               | 54, jedna linia | Desenha o ponteiro pequeno e o ponteiro grande.                          | 47     | to samo                                                 | 47    | 7     |

- Drugi wariant krzyżówki, bliższy polskiemu: „Completa as contas. Lê para a direita e para baixo.” (51 znaków, zapas 3).
- Najciaśniejsze w szkicu są pierwsze zdanie Kodowania w Zapisz (2 znaki, w dymku 5,7 mm przy minimum 5,5 mm) i „Od najmniejszego” (3 znaki).
- Cztery jednozdaniowe polecenia mają dokładnie 47 znaków, czyli tyle, ile mieści linia dymka z własnym obrazkiem: krzyżówka, zegar Dorysuj i labirynt liczbowy (Poziomy 1–4 oraz 5). Zapas szacunku to 0,5 mm. W Arialu i Segoe UI dwa sprawdzone z nich mają 127–138 mm z 152 mm. Dodanie jednej litery złamie zdanie na dwie linie, co układ dopuszcza.
- Dyktando i Kodowanie Zapisz **muszą** być dłuższe niż 54 znaki razem, bo test wymaga na nich dwóch linii (`src/lib/plain-instruction-cards.test.ts`). Dyktando ma 59, więc za mocne skrócenie da czerwony test.
- `sheet.sudoku.use`: „Usa:” ma 4 znaki i 11 mm przy 14 mm miejsca. Mieści się.

### 10. Napis startu w kółku

- Słowo `sheet.label.start` stoi w labiryncie, labiryncie liczbowym i w kółku Kodowania bez postaci (`src/components/CodingSheet.tsx:99-108`, `src/components/CodingPlayBoard.tsx:397-407`, `scripts/build-thumbnails.mjs:1063-1068`). Rozmiar czcionki to stałe 0,22 pola (`src/lib/coding/sheet.ts:44`), bez względu na słowo.

| Poziom | Miejsce w kółku | 5 liter („Start”) | 6 liter („Início”) | 7 liter („Partida”) | Czcionka dla 6 / 7 liter |
| ------ | --------------- | ----------------- | ------------------ | ------------------- | ------------------------ |
| 1      | 22,9 mm         | 19,4 mm           | 23,3 mm            | 27,2 mm             | 98% / 84%                |
| 2      | 19,3 mm         | 16,6 mm           | 19,9 mm            | 23,2 mm             | 97% / 84%                |
| 3      | 14,4 mm         | 12,6 mm           | 15,1 mm            | 17,6 mm             | 96% / 82%                |
| 4      | 11,6 mm         | 10,3 mm           | 12,4 mm            | 14,4 mm             | 94% / 81%                |

- Prawdziwa szerokość pogrubionego napisu na Poziomie 4 (Arial i Segoe UI w Windows): „Início” 10,3 i 10,2 mm, „Partida” 13,4 mm w obu. „Início” się zmieści, „Partida” wyjdzie poza kółko.
- „Partida” znaczy też „mecz, rozgrywka”. „Início” i „Meta” tego nie mają.

### 11. Nazwy kart do wyboru

Pierwsza propozycja jest zalecana. Niesprawdzone.

| Karta                  | Propozycje                                                 |
| ---------------------- | ---------------------------------------------------------- |
| Dyktando graficzne     | Ditado gráfico · Desenho com setas                         |
| Szlaczki               | Grafismos · Traçados e padrões                             |
| Kto ma więcej          | Onde há mais dinheiro · Quem tem mais                      |
| Który nie pasuje       | O intruso · Descobre o intruso                             |
| Od najmniejszego       | Do mais pequeno ao maior · Por ordem de tamanho            |
| Labirynt liczbowy      | Labirinto de números · Labirinto numérico                  |
| Kodowanie              | Segue as setas · Programação com setas · Primeiros códigos |
| Krzyżówka matematyczna | Cruzadas matemáticas · Palavras cruzadas de contas         |

Najdłuższe słowo to „Programação” albo „matemáticas” (11 liter). Kolumna katalogu na 360 px mieści ok. 18 liter bez spacji (szacunek z researchu niemieckiego).

### 12. Treści zależne od kraju

- **Święta.** W Portugalii Dzień Matki to pierwsza niedziela maja, Dzień Ojca 19 marca, a Dzień Dziadków 26 lipca. Znalazłem tylko źródła hiszpańskojęzyczne, z których jedno obejmuje Portugalię przy Dniu Ojca ([hacecuentas](https://hacecuentas.com/calculadora-cuando-es-el-dia-del-padre-madre-nino-por-pais)), więc daty są do potwierdzenia. Okna postaci to 12–27 maja, 9–24 czerwca i 7–23 stycznia (`src/lib/sheet/character.ts:22-28`). **Jeśli daty się potwierdzą, trzy okna nie obejmują ich wcale.**
- **Dane właściciela.** Portugalski Decreto-Lei 7/2004, art. 10, wymaga od dostawców usług online nazwy, adresu, kontaktu i numeru podatkowego ([Diário da República](https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/2004-73199154-73197486)). Nie ustaliłem, czy dotyczy to darmowej strony prowadzonej z Polski. **Pytanie do prawnika.**
- **Formularz opinii**: portugalskiego nie ma.

### 13. Testy, które mylą ten język z polskim

- `tests/e2e/english-cards.spec.ts:10-13` szuka polskich resztek po literach `ąćęłńóśźż` i słowach, wśród nich „meta”. Po portugalsku „ó” i „Meta” są poprawne, więc lista potrzebuje wersji dla języka. Niemiecki miał ten kłopot tylko ze słowem „Profil”.
- `src/lib/cards.test.ts:33-36` rozpoznaje miniaturę labiryntu po słowie mety. „Meta” jest taka sama jak po polsku, więc skopiowana polska miniatura przeszłaby test. Miniatura drukuje też słowo startu, które się różni.
- Ta sama słabość jest w `expectEnglishSheet` (`english-cards.spec.ts`), gdzie labirynt sprawdza samą metę.

## Code References

- `src/i18n/languages.ts:14-17` — rejestr języków
- `src/i18n/messages-check.ts:47-58` — wymagane formy liczby mnogiej
- `src/lib/play/speech-voice.ts:33-85` — nazwy głosów i wybór
- `src/lib/sheet/speech.ts:67-122` — podział na zdania i rozmiar linii w dymku
- `src/lib/sheet/plain-instruction.ts:50-72` — linia bez postaci i błąd za szerokiego zdania
- `src/lib/coding/layout.ts:160-165`, `src/lib/coding/sheet.ts:43-44` — kółko startu
- `src/lib/clock/levels.ts:135-173` — pory dnia i losowane godziny
- `src/lib/money/currencies.ts:21` — domyślna waluta

## Architecture Insights

- **Region jest w tagu, nie w adresie.** Pełny tag `pt-PT` jest potrzebny w głosie i w liczbie mnogiej, więc nie wolno go skrócić „dla porządku”.
- **Dwa miejsca druku są wspólne z hiszpańskim**: kółko startu i piąte słowo pory dnia. Jedna zmiana obsłuży oba języki.
- **Kółko startu to jedyny napis `sheet.*` bez testu szerokości** wśród miejsc sprawdzonych w tym researchu. Test trzeba dopisać razem ze zmianą rozmiaru.

## Historical Context

- `context/archive/2026-12-21-i18n-foundation/decisions.md` — adresy, waluta per język, jedna reguła zegara. Piąte słowo pory dnia uzupełnia tę regułę, a nie zmienia zakresów ani zapisu godzin.
- `context/changes/english-version/decisions.md` — przypadek 14 (kółko startu bez zmian, zapas 1,3 mm) i zasady dymka 1–4.
- `context/foundation/lessons.md` — wydruk mierzyć osobno w Safari, Chrome iOS i Brave iOS.

## Related Research

- `context/changes/german-version/research.md` (na gałęzi `claude/german-version-plan`)
- `context/changes/spanish-version/research.md`
- `context/changes/english-version/research.md`

## Open Questions

Decyzje użytkowniczki są w `plan.md`, sekcja „Otwarte pytania”. Czego ten research nie ustalił:

- poprawności językowej szkicu i tego, czy nie ma w nim brazylijskich form;
- nazw głosów na prawdziwym iPhonie i Androidzie;
- słowa przy 19–20 i 1–3 w użyciu szkolnym;
- znaków mnożenia i dzielenia w portugalskich szkołach;
- dat świąt w portugalskim źródle;
- obowiązku podania danych właściciela;
- stanu kodu po S-72, S-73, S-74 i S-78.

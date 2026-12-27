import type { Dictionary } from "../../message.ts";

// The "Jak to działa" page: headings, rule rows and their paragraphs. The card rows come from the pages module.
export const howItWorks = {
  "howItWorks.pageTitle": "PrintoKids - Jak to działa",
  "howItWorks.heading": "Jak to działa",
  "howItWorks.group.settings": "Ustawienia i zasady",
  "howItWorks.group.cards": "Karty",
  "howItWorks.group.goodToKnow": "Dobrze wiedzieć",
  "howItWorks.openCard": "Otwórz {title}",

  "howItWorks.onScreen.title": "Karty na ekranie",
  "howItWorks.onScreen.intro":
    "Niektóre karty dziecko może rozwiązać na ekranie telefonu, tabletu albo komputera, bez drukowania. Ty wybierasz kartę, poziom i ustawienia, generujesz kartę i stukasz „Rozwiąż na ekranie”, a potem podajesz urządzenie dziecku. Widok gry zajmuje cały ekran i nie ma tekstu do czytania. Wyjdziesz z niego strzałką w lewym górnym rogu albo przyciskiem Wstecz; gdy gra trwa, najpierw zapyta, czy na pewno.",
  "howItWorks.onScreen.play":
    "Dziecko stuka odpowiedzi, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je wybrana postać. Gra niczego nie zapisuje: ani w profilu, ani na urządzeniu, a wydruk karty działa jak zawsze.",
  // About a voice of the page's language.
  "howItWorks.onScreen.speaker":
    "Jeśli przeglądarka ma polski głos, obok strzałki wyjścia jest przycisk z głośnikiem: stuknięcie czyta na głos polecenie karty, drugie stuknięcie przerywa. Na karcie „Zegar” z godzinami 24 h mały głośnik czyta też porę dnia, na przykład „rano”. Bez polskiego głosu głośników nie ma.",
  // {tag} and {switch} are the catalog's labels, {titles} the list of the cards with a game view.
  "howItWorks.onScreen.cards":
    "Takie karty mają w katalogu tag „{tag}” na miniaturze, a przełącznik „{switch}” pod chipami nad katalogiem zostawia tylko je; działa razem z wybraną umiejętnością. Dziś to: {titles}.",

  "howItWorks.character.title": "Postać i własny obrazek",
  "howItWorks.character.onCards":
    "Na labiryncie postać stoi przy starcie. Na pozostałych kartach stoi przy zdaniu polecenia i „mówi” je w dymku. Postać jest ozdobą: nie zmienia zadania, odpowiedzi ani trudności i drukuje się w kolorze.",
  "howItWorks.character.ownImage":
    "Zamiast postaci z katalogu możesz wybrać „Własny obrazek” na liście postaci: przy pasku „Postać” na karcie, przy tworzeniu profilu i przy ulubionej postaci. Wskaż plik z urządzenia, np. zdjęcie dziecka albo jego rysunek (JPEG, PNG, WebP albo HEIC, do 8 MB). Obrazek zostaje w przeglądarce i nie jest wysyłany na serwer. Może być też ulubioną postacią profilu.",

  "howItWorks.levels.title": "Poziomy",
  "howItWorks.levels.rules":
    "Poziom wybierasz na pasku każdej karty. Karta ma albo poziomy łatwy, średni i trudny, albo numery (Poziom 1, 2, 3…). Przy każdym poziomie jest krótki opis tego, co się zmienia. Poziomy nie oceniają dziecka, a numery i nazwy nie są porównywalne między kartami. Tylko na kartach „Labirynt”, „Symetria”, „Sekwencje” i „Dyktando graficzne” widać typowy wiek jako wskazówkę na pierwszy wybór. Poziomy każdej karty są w jej wierszu poniżej, w grupie „Karty”.",

  "howItWorks.profile.title": "Profil dziecka i ulubiona postać",
  "howItWorks.profile.remembers":
    "Profil to imię i ulubiona postać. Profil sam zapamiętuje ustawienia każdej karty z paska (poziom, kolory, kategorię i inne), więc przy następnej wizycie pasek jest taki, jak dziecko ostatnio go zostawiło. Każda zmiana zapisuje się od razu, bez przycisku „Zapisz”. Bez profilu urządzenie pamięta ostatnie ustawienia osobno dla każdej karty. Drukowanie nie wymaga profilu.",
  "howItWorks.profile.favorite":
    "Ulubiona postać zmienia się tylko wtedy, gdy zrobisz to jawnie: w oknie profilu albo wyborem „Ustaw jako ulubioną” pod listą postaci na pasku. Inna postać wybrana na pasku działa tylko do końca wizyty na tej stronie, a przy następnym wejściu wraca ulubiona.",

  "howItWorks.seasons.title": "Pory roku i wydarzenia specjalne",
  // Written per language with the names of the characters and categories inflected; not composed from their labels.
  "howItWorks.seasons.windows":
    "Część postaci i kategorii obiektów jest na listach tylko w swoich dniach, według daty na urządzeniu. Wiosną (od 1 marca do 31 maja) lista postaci ma Bociana, Motyla i Pszczółkę, latem (od 1 czerwca do 31 sierpnia) Biedronkę i Kraba, jesienią (od 1 września do 30 listopada) Jeża, Lisa i Wiewiórkę. Od 1 grudnia do 6 stycznia dochodzą Mikołaj i Renifer, a pasek kategorii na kartach „Symetria”, „Nonogram”, „Dyktando graficzne” i „Skopiuj obrazek” ma kategorię „Boże Narodzenie”. Od 1 grudnia do końca lutego lista ma też Bałwanka, Pingwina i Niedźwiedzia polarnego, a pasek kategorię „Zima”. Od 1 marca do 31 maja pasek ma też kategorię „Wiosna” (pisanka, krokus, stokrotka, ul, tulipan, biedronka, bocian, konewka), a od 1 czerwca do 31 sierpnia kategorię „Lato” (słońce, arbuz, parasol plażowy, rozgwiazda, namiot, krab, żaglówka, wiaderko z łopatką, flaming, a także truskawka, ananas, latarnia morska i rożek z lodami).",
  "howItWorks.seasons.events":
    "Wokół wydarzeń specjalnych lista postaci ma jeszcze postacie okazji, od dwóch tygodni przed dniem do dnia po nim: Babcię i Dziadka (Dzień Babci i Dziadka, od 7 do 23 stycznia), Misia i Amorka (Walentynki, od 31 stycznia do 15 lutego), Zajączka i Kurczaczka (Wielkanoc, od 8 marca do 30 kwietnia), Mamę (od 12 do 27 maja), Misia z balonem (Dzień Dziecka, od 18 maja do 2 czerwca), Tatę (od 9 do 24 czerwca), Sowę oraz Chłopca i Dziewczynkę z plecakiem (Pierwszy dzwonek, od 15 sierpnia do 7 września), Duszka, Nietoperza i Pająka na nitce (Dynioween, od 17 października do 1 listopada). Miś jest też na liście od 11 do 26 listopada, na Dzień Pluszowego Misia.",
  "howItWorks.seasons.outside":
    "Poza swoimi dniami postać nie jest na liście, ale zapisana ulubiona albo ostatnio użyta zostaje, a „Wszystkie” przez cały rok losuje z pełnego katalogu obiektów.",

  "howItWorks.data.title": "Twoje dane",
  "howItWorks.data.onDevice":
    "Profile, ustawienia kart i własny obrazek zostają w przeglądarce na tym urządzeniu. Aplikacja nie ma kont i nie wysyła ich na serwer.",
  // About a voice of the page's language.
  "howItWorks.data.speaker":
    "Głośnik czyta stałe zdanie polecenia głosem przeglądarki. Gdy urządzenie nie ma lokalnego polskiego głosu, przeglądarka może wysłać to zdanie do swojej usługi głosu, a zdanie może zdradzić poziom i tryb karty. Tak samo jest ze słowem pory dnia na karcie „Zegar”. Aplikacja nie przekazuje jej profilu, imienia ani innych ustawień.",
} as const satisfies Dictionary;

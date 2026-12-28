// The Portuguese (Portugal) texts of the cards as data (S-75, phase 1). `measure.mts` measures them and builds the report
// and the preview. To change a text, edit it here and run the measurement again. `pl` says in Polish what the text means,
// word for word, for a reader who does not know Portuguese; it is not the Polish text of the card.

export interface Option {
  text: string;
  pl: string;
  note?: string;
}

/** `text` is the text accepted on 2026-12-26 (decisions.md). `options` are the candidates that were not chosen. */
export interface DraftText extends Option {
  options?: readonly Option[];
}

export const LANGUAGE = { id: "pt", tag: "pt-PT", name: "portugalski", polishName: "po portugalsku" } as const;

/** The key phase 2 adds for the hours 1–3. Until then the clock reads `night` there. */
export const SMALL_HOURS_KEY = "sheet.zegar.partOfDay.smallHours";

/** Samples for the choice of the tone towards the parent; they are not texts of the measurement. */
export const TONES: readonly { name: string; samples: readonly Option[] }[] = [
  {
    name: "a · dwa tony (wybrane): dziecko na „tu”, rodzic grzecznie, bez słowa „você”",
    samples: [
      { text: "Escolha o nível e imprima a ficha.", pl: "do rodzica: Proszę wybrać poziom i wydrukować kartę." },
      { text: "Liga cada imagem à sua sombra.", pl: "do dziecka: Połącz każdy obrazek z jego cieniem." },
    ],
  },
  {
    name: "b · wszędzie na „tu”: luźniej, dla części rodziców zbyt poufale",
    samples: [
      { text: "Escolhe o nível e imprime a ficha.", pl: "do rodzica: Wybierz poziom i wydrukuj kartę." },
      { text: "Liga cada imagem à sua sombra.", pl: "do dziecka: Połącz każdy obrazek z jego cieniem." },
    ],
  },
];

export const TEXTS: Readonly<Record<string, DraftText>> = {
  // --- Names of the cards ---------------------------------------------------------------------------------------------
  "card.cienie.title": { text: "Sombras", pl: "Cienie" },
  "card.dyktando.title": {
    text: "Ditado gráfico",
    pl: "Dyktando graficzne",
    options: [{ text: "Desenho com setas", pl: "Rysunek ze strzałkami" }],
  },
  "card.kodowanie.title": {
    text: "Programação com setas",
    pl: "Programowanie strzałkami",
    note: "obejmuje oba tryby",
    options: [
      {
        text: "Segue as setas",
        pl: "Idź za strzałkami",
        note: "opisuje tylko tryb Wykonaj i pasuje też do dyktanda graficznego",
      },
      { text: "Primeiros códigos", pl: "Pierwsze kody" },
    ],
  },
  "card.krzyzowka.title": {
    text: "Contas cruzadas",
    pl: "Skrzyżowane działania",
    note: "najkrócej",
    options: [
      { text: "Cruzadas matemáticas", pl: "Krzyżówki matematyczne" },
      {
        text: "Palavras cruzadas de contas",
        pl: "Krzyżówka z działań",
        note: "dosłownie „skrzyżowane słowa”, a słów tu nie ma",
      },
    ],
  },
  "card.pieniadze.title": {
    text: "Quem tem mais",
    pl: "Kto ma więcej",
    options: [
      { text: "Onde há mais dinheiro", pl: "Gdzie jest więcej pieniędzy", note: "te same słowa co w poleceniu karty" },
    ],
  },
  "card.niepasuje.title": {
    text: "O intruso",
    pl: "Intruz",
    options: [{ text: "Descobre o intruso", pl: "Znajdź intruza" }],
  },
  "card.labirynt.title": { text: "Labirinto", pl: "Labirynt" },
  "card.liczby.title": {
    text: "Labirinto de números",
    pl: "Labirynt z liczb",
    options: [{ text: "Labirinto numérico", pl: "Labirynt liczbowy" }],
  },
  "card.nonogram.title": { text: "Nonograma", pl: "Nonogram" },
  "card.odnajmniejszego.title": {
    text: "Por ordem de tamanho",
    pl: "Według wielkości",
    options: [{ text: "Do mais pequeno ao maior", pl: "Od najmniejszego do największego" }],
  },
  "card.policz.title": { text: "Conta as imagens", pl: "Policz obrazki" },
  "card.sekwencje.title": { text: "Sequências", pl: "Sekwencje" },
  "card.kopiuj.title": { text: "Copia o desenho", pl: "Skopiuj rysunek" },
  "card.sudoku.title": { text: "Sudoku", pl: "Sudoku" },
  "card.symetria.title": { text: "Simetria", pl: "Symetria" },
  "card.szlaczki.title": {
    text: "Grafismos",
    pl: "Szlaczki (ćwiczenia grafomotoryczne)",
    options: [{ text: "Traçados e padrões", pl: "Linie i wzory" }],
  },
  "card.zegar.title": { text: "Relógio", pl: "Zegar" },

  // --- Captions on the sheet ------------------------------------------------------------------------------------------
  "sheet.label.start": {
    text: "Início",
    pl: "Początek",
    options: [
      {
        text: "Partida",
        pl: "Start (wyścigu)",
        note: "znaczy też „mecz”; w poleceniach byłoby „da partida até à meta”",
      },
    ],
  },
  "sheet.label.finish": { text: "Meta", pl: "Meta" },
  "sheet.sudoku.use": { text: "Usa:", pl: "Użyj:" },
  "sheet.zegar.partOfDay.morning": { text: "da manhã", pl: "rano (godziny 6–10)" },
  "sheet.zegar.partOfDay.afternoon": { text: "da tarde", pl: "po południu (13–16)" },
  "sheet.zegar.partOfDay.evening": { text: "da noite", pl: "wieczorem (19–20)" },
  "sheet.zegar.partOfDay.night": { text: "da noite", pl: "w nocy (23)" },
  [SMALL_HOURS_KEY]: {
    text: "da madrugada",
    pl: "nad ranem, po północy (1–3)",
    note: "osobne słowo wymaga fazy 2",
    options: [{ text: "da manhã", pl: "rano", note: "też się mówi przy 1–3, ale to samo słowo stoi przy 6–10" }],
  },

  // --- Instructions on the sheet --------------------------------------------------------------------------------------
  "sheet.symetria.instruction": {
    text: "Desenha a outra metade, como num espelho.",
    pl: "Narysuj drugą połowę, jak w lustrze.",
  },
  "sheet.sekwencje.instruction": {
    text: "O que falta na casa vazia? Completa.",
    pl: "Czego brakuje w pustym polu? Uzupełnij.",
  },
  "sheet.sudoku.instruction": {
    text: "Completa as casas vazias. Nada se repete numa linha, coluna ou bloco.",
    pl: "Uzupełnij puste pola. Nic się nie powtarza w rzędzie, kolumnie ani bloku.",
    options: [
      {
        text: "Completa as casas vazias. Não repitas nada em nenhuma linha, coluna ou bloco.",
        pl: "Uzupełnij puste pola. Nie powtarzaj niczego w żadnym rzędzie, kolumnie ani bloku.",
        note: "zwraca się wprost do dziecka, ale druga linia ma mniejszą czcionkę",
      },
    ],
  },
  "sheet.nonogram.instruction": {
    text: "Pinta segundo os números. O que se esconde?",
    pl: "Koloruj według liczb. Co się ukrywa?",
    options: [
      {
        text: "Pinta os quadrados pelos números. O que se esconde?",
        pl: "Zamaluj kratki według liczb. Co się ukrywa?",
        note: "mówi wprost o kratkach, ale zostaje mniej miejsca",
      },
    ],
  },
  "sheet.nonogram.latwy.instruction": {
    text: "Pinta cada linha segundo as pistas.",
    pl: "Pokoloruj każdy rząd według wskazówek.",
  },
  "sheet.dyktando.instruction": {
    text: "Começa no ponto. Segue as setas pelas linhas da quadrícula.",
    pl: "Zacznij od kropki. Idź za strzałkami po liniach kratki.",
  },
  "sheet.pieniadze.instruction": {
    text: "Onde há mais dinheiro? Escreve <, > ou =.",
    pl: "Gdzie jest więcej pieniędzy? Napisz <, > albo =.",
  },
  "sheet.niepasuje.instruction": { text: "Qual é o intruso? Rodeia-o.", pl: "Który jest intruzem? Zakreśl go." },
  "sheet.kopiuj.instruction": {
    text: "Copia o desenho para a quadrícula vazia.",
    pl: "Przerysuj rysunek na pustą kratkę.",
  },
  "sheet.krzyzowka.instruction": {
    text: "Completa as contas na horizontal e na vertical.",
    pl: "Uzupełnij działania w poziomie i w pionie.",
    options: [
      {
        text: "Completa as contas. Lê para a direita e para baixo.",
        pl: "Uzupełnij działania. Czytaj w prawo i w dół.",
        note: "prostsze słowa, bliżej polskiego, ale zostaje mniej miejsca",
      },
    ],
  },
  "sheet.odnajmniejszego.instruction": {
    text: "Numera do mais pequeno ao maior. Usa números ou pontos.",
    pl: "Ponumeruj od najmniejszego do największego. Użyj liczb albo kropek.",
    options: [
      {
        text: "Começa pelo mais pequeno. Usa números ou pontos.",
        pl: "Zacznij od najmniejszego. Użyj liczb albo kropek.",
        note: "krócej, ale nie mówi wprost „ponumeruj”",
      },
    ],
  },
  "sheet.cienie.instruction": { text: "Liga cada imagem à sua sombra.", pl: "Połącz każdy obrazek z jego cieniem." },
  "sheet.szlaczki.dots.instruction": {
    text: "Passa o lápis por cima dos pontos.",
    pl: "Prowadź ołówek po kropkach.",
  },
  "sheet.szlaczki.dotsThenFree.instruction": {
    text: "Passa por cima dos pontos e depois continua sem ajuda.",
    pl: "Prowadź po kropkach, a potem rysuj dalej bez pomocy.",
    note: "dokładniej, ale wykorzystuje cały limit",
    options: [
      { text: "Segue os pontos e depois continua sem ajuda.", pl: "Idź po kropkach, a potem rysuj dalej bez pomocy." },
    ],
  },
  "sheet.szlaczki.line.instruction": {
    text: "Continua o padrão até ao fim da linha.",
    pl: "Rysuj wzór dalej do końca linii.",
  },
  "sheet.liczby.byOne.instruction": {
    text: "Segue os números 1, 2, 3… do início até à meta.",
    pl: "Idź po liczbach 1, 2, 3… od początku do mety.",
  },
  "sheet.liczby.byTwo.instruction": {
    text: "Conta de 2 em 2: 2, 4, 6… do início até à meta.",
    pl: "Licz co 2: 2, 4, 6… od początku do mety.",
  },
  "sheet.liczby.byFive.instruction": {
    text: "Conta de 5 em 5: 5, 10, 15… do início até à meta.",
    pl: "Licz co 5: 5, 10, 15… od początku do mety.",
  },
  "sheet.zegar.odczytaj.instruction": {
    text: "Que horas são? Escreve por baixo do relógio.",
    pl: "Która godzina? Napisz pod zegarem.",
  },
  "sheet.zegar.dorysuj.instruction": {
    text: "Desenha o ponteiro pequeno e o ponteiro grande.",
    pl: "Narysuj małą wskazówkę i dużą wskazówkę.",
  },
  "sheet.zegar.polacz.instruction": {
    text: "Liga cada relógio à hora certa.",
    pl: "Połącz każdy zegar z właściwą godziną.",
  },
  "sheet.kodowanie.zapisz.instruction": {
    text: "Desenha com setas o caminho mais curto até à meta. Cada seta é um passo.",
    pl: "Narysuj strzałkami najkrótszą drogę do mety. Każda strzałka to jeden krok.",
    options: [
      {
        text: "Mostra com setas o caminho mais curto até à meta. Cada seta é um passo.",
        pl: "Pokaż strzałkami najkrótszą drogę do mety. Każda strzałka to jeden krok.",
      },
      {
        text: "Escreve com setas o caminho mais curto até à meta. Cada seta é um passo.",
        pl: "Zapisz strzałkami najkrótszą drogę do mety. Każda strzałka to jeden krok.",
        note: "najbliżej polskiego",
      },
    ],
  },
  "sheet.kodowanie.zapisz.instructionGrouped": {
    text: "Escreve o caminho mais curto até à meta. Usa sempre um número e uma seta.",
    pl: "Zapisz najkrótszą drogę do mety. Używaj zawsze liczby i strzałki.",
  },
  "sheet.kodowanie.wykonaj.instruction": {
    text: "Segue as setas. Rodeia a imagem a que chegas.",
    pl: "Idź za strzałkami. Zakreśl obrazek, do którego dojdziesz.",
  },

  // "Policz" (S-79) joined the cards after the choice of 2026-12-26, so these four are a draft of phase 3.
  "sheet.policz.kropki.instruction": {
    text: "Conta as imagens. Desenha o mesmo número de pontos.",
    pl: "Policz obrazki. Narysuj tę samą liczbę kropek.",
  },
  "sheet.policz.zakresl.instruction": {
    text: "Conta as imagens. Rodeia o número certo.",
    pl: "Policz obrazki. Zakreśl właściwą liczbę.",
  },
  "sheet.policz.wpisz.instruction": {
    text: "Conta as imagens. Escreve quantas são.",
    pl: "Policz obrazki. Napisz, ile ich jest.",
  },
  "sheet.policz.wymieszane.instruction": {
    text: "Conta as imagens iguais. Escreve quantas são.",
    pl: "Policz takie same obrazki. Napisz, ile ich jest.",
  },

  // --- Sentences only the speaker of the game says: no digits, signs or ellipsis ----------------------------------------
  "speech.pieniadze.instruction": {
    text: "Onde há mais dinheiro? Põe o sinal: maior, menor ou igual.",
    pl: "Gdzie jest więcej pieniędzy? Wstaw znak: większe, mniejsze albo równe.",
  },
  "speech.niepasuje.instruction": {
    text: "Escolhe em cada linha a imagem que não pertence ao grupo.",
    pl: "Wybierz w każdym rzędzie obrazek, który nie należy do grupy.",
  },
  "speech.odnajmniejszego.instruction": {
    text: "Ordena as imagens da mais pequena à maior. Arrasta-as com o dedo.",
    pl: "Ułóż obrazki od najmniejszego do największego. Przeciągnij je palcem.",
  },
  "speech.liczby.byOne.instruction": {
    text: "Passa o dedo pelos números: um, dois, três e por aí fora, do início até à meta.",
    pl: "Prowadź palcem po liczbach: jeden, dwa, trzy i tak dalej, od początku do mety.",
  },
  "speech.liczby.byTwo.instruction": {
    text: "Conta de dois em dois: dois, quatro, seis e por aí fora, do início até à meta.",
    pl: "Licz co dwa: dwa, cztery, sześć i tak dalej, od początku do mety.",
  },
  "speech.liczby.byFive.instruction": {
    text: "Conta de cinco em cinco: cinco, dez, quinze e por aí fora, do início até à meta.",
    pl: "Licz co pięć: pięć, dziesięć, piętnaście i tak dalej, od początku do mety.",
  },
  "speech.kodowanie.wykonaj.instruction": {
    text: "Traça o caminho que as setas mostram.",
    pl: "Narysuj drogę, którą pokazują strzałki.",
  },
};

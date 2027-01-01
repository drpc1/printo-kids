import type { Translation } from "../../message.ts";
import type { sheet as source } from "../pl/sheet.ts";

// The printed texts in Portuguese, chosen and measured in phase 1 of S-75. Some of them use the whole limit of their
// card, so measure a changed text again (context/changes/portuguese-version/decisions.md says how).
export const sheet = {
  "sheet.label.start": "Início",
  "sheet.label.finish": "Meta",

  "sheet.symetria.instruction": "Desenha a outra metade, como num espelho.",
  "sheet.sekwencje.instruction": "O que falta na casa vazia? Completa.",
  "sheet.sudoku.instruction": "Completa as casas vazias. Nada se repete numa linha, coluna ou bloco.",
  "sheet.sudoku.use": "Usa:",
  "sheet.nonogram.instruction": "Pinta segundo os números. O que se esconde?",
  "sheet.nonogram.latwy.instruction": "Pinta cada linha segundo as pistas.",
  "sheet.dyktando.instruction": "Começa no ponto. Segue as setas pelas linhas da quadrícula.",
  "sheet.pieniadze.instruction": "Onde há mais dinheiro? Escreve <, > ou =.",
  "sheet.niepasuje.instruction": "Qual é o intruso? Rodeia-o.",
  "sheet.kopiuj.instruction": "Copia o desenho para a quadrícula vazia.",
  "sheet.krzyzowka.instruction": "Completa as contas na horizontal e na vertical.",
  "sheet.odnajmniejszego.instruction": "Numera do mais pequeno ao maior. Usa números ou pontos.",
  "sheet.cienie.instruction": "Liga cada imagem à sua sombra.",

  "sheet.szlaczki.dots.instruction": "Passa o lápis por cima dos pontos.",
  "sheet.szlaczki.dotsThenFree.instruction": "Passa por cima dos pontos e depois continua sem ajuda.",
  "sheet.szlaczki.line.instruction": "Continua o padrão até ao fim da linha.",

  "sheet.liczby.byOne.instruction": "Segue os números 1, 2, 3… do início até à meta.",
  "sheet.liczby.byTwo.instruction": "Conta de 2 em 2: 2, 4, 6… do início até à meta.",
  "sheet.liczby.byFive.instruction": "Conta de 5 em 5: 5, 10, 15… do início até à meta.",

  "sheet.zegar.odczytaj.instruction": "Que horas são? Escreve por baixo do relógio.",
  "sheet.zegar.dorysuj.instruction": "Desenha o ponteiro pequeno e o ponteiro grande.",
  "sheet.zegar.polacz.instruction": "Liga cada relógio à hora certa.",
  // One word for the evening and the night, another past midnight.
  "sheet.zegar.partOfDay.morning": "da manhã",
  "sheet.zegar.partOfDay.afternoon": "da tarde",
  "sheet.zegar.partOfDay.evening": "da noite",
  "sheet.zegar.partOfDay.night": "da noite",
  "sheet.zegar.partOfDay.smallHours": "da madrugada",

  "sheet.kodowanie.zapisz.instruction": "Desenha com setas o caminho mais curto até à meta. Cada seta é um passo.",
  "sheet.kodowanie.zapisz.instructionGrouped":
    "Escreve o caminho mais curto até à meta. Usa sempre um número e uma seta.",
  "sheet.kodowanie.wykonaj.instruction": "Segue as setas. Rodeia a imagem a que chegas.",

  // Policz: by the answer mode on levels 1-2; the last one on levels 3-4.
  "sheet.policz.kropki.instruction": "Desenha um ponto por cada imagem.",
  "sheet.policz.zakresl.instruction": "Rodeia o número de imagens.",
  "sheet.policz.wpisz.instruction": "Escreve quantas imagens há.",
  "sheet.policz.wymieszane.instruction": "Escreve quantas imagens há de cada tipo.",
  // "Sklepik": one instruction for every level.
  "sheet.sklepik.instruction": "Quanto pagas? Liga cada preço ao dinheiro certo.",
} satisfies Translation<typeof source>;

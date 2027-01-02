import type { Translation } from "../../message.ts";
import type { cardPage as source } from "../pl/card-page.ts";

export const cardPage = {
  "cardPage.generate": "Gerar",
  "cardPage.print": "Imprimir",
  "cardPage.failed": "Não foi possível criar a ficha.",
  "cardPage.showSolution": "Mostrar a solução",
  "cardPage.nonogramSimpleSheet": "Nonograma com pistas",

  "reprint.title": "Esta ficha já foi impressa",
  "reprint.description": "A criança vai receber o mesmo exercício outra vez. Criar uma ficha nova?",
  "reprint.same": "Imprimir a mesma",
  "reprint.new": "Ficha nova",

  "dialog.close": "Fechar",

  "remember.saved": "Guardado no perfil de {name}",
  "remember.failed": "Não foi possível guardar as definições",

  "failure.invariant": "A ficha não passou na verificação (código: {code}). É um erro da aplicação.",
  // {level} may be "Nível 3" or "fácil", so the word "nível" does not stand in front of it.
  "failure.exhaustedLevel": "Não há mais fichas diferentes para «{level}». Altere as definições e tente novamente.",
  "failure.exhaustedCategory":
    "Não há mais fichas diferentes na categoria «{category}» para «{level}». Altere as definições e tente novamente.",

  "bar.choiceName": "{label}: {value}",
  "bar.choiceLabel": "{label}:",
  "bar.level": "Nível",
  "bar.chooseLevel": "Escolher nível",
  "bar.shape": "Forma",
  "bar.chooseShape": "Escolher forma",
  "bar.nonogramLevel": "Nível de «Nonograma»",
  "bar.copyDrawingLevel": "Nível de «Copia o desenho»",
  "bar.category": "Categoria",
  "bar.chooseCategory": "Escolher categoria",
  "bar.mode": "Modo",
  "bar.chooseMode": "Escolher modo",
  "bar.size": "Tamanho",
  "bar.chooseSize": "Escolher tamanho",
  "bar.currency": "Moeda",
  "bar.colors": "Cores",
  "bar.lines": "Linhas",
  "bar.h24": "24 h",
  "bar.symbols": "Símbolos",
  "bar.shapes": "Formas",
  "bar.digits": "Números",
  "bar.character": "Personagem",
  "bar.chooseCharacter": "Escolher personagem",
  "bar.thisCardOnly": "Só para esta ficha",
  "bar.setFavorite": "Definir como favorita de {name}",
  "bar.saveProfileFailed": "Não foi possível guardar o perfil",

  "bar.answer": "Resposta",
  "bar.chooseAnswer": "Escolher resposta",
} satisfies Translation<typeof source>;

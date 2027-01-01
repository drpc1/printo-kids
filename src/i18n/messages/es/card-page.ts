import type { Translation } from "../../message.ts";
import type { cardPage as source } from "../pl/card-page.ts";

export const cardPage = {
  "cardPage.generate": "Generar",
  "cardPage.print": "Imprimir",
  "cardPage.failed": "No se ha podido crear la ficha.",
  "cardPage.showSolution": "Mostrar la solución",
  "cardPage.nonogramSimpleSheet": "Nonograma con pistas",

  "reprint.title": "Esta ficha ya se ha impreso",
  "reprint.description": "El niño recibirá el mismo ejercicio otra vez. ¿Crear una ficha nueva?",
  "reprint.same": "Imprimir la misma",
  "reprint.new": "Ficha nueva",

  "dialog.close": "Cerrar",

  "remember.saved": "Guardado en el perfil de {name}",
  "remember.failed": "No se han podido guardar los ajustes",

  "failure.invariant": "La ficha no ha pasado la comprobación (código: {code}). Es un error de la aplicación.",
  // {level} may be "Nivel 3" or "fácil", so the word "nivel" does not stand in front of it.
  "failure.exhaustedLevel": "No hay más fichas distintas para «{level}». Cambia los ajustes e inténtalo de nuevo.",
  "failure.exhaustedCategory":
    "No hay más fichas distintas en la categoría «{category}» para «{level}». Cambia los ajustes e inténtalo de nuevo.",

  "bar.choiceName": "{label}: {value}",
  "bar.choiceLabel": "{label}:",
  "bar.level": "Nivel",
  "bar.chooseLevel": "Elegir nivel",
  "bar.shape": "Forma",
  "bar.chooseShape": "Elegir forma",
  "bar.nonogramLevel": "Nivel de «Nonograma»",
  "bar.copyDrawingLevel": "Nivel de «Copia el dibujo»",
  "bar.category": "Categoría",
  "bar.chooseCategory": "Elegir categoría",
  "bar.mode": "Modo",
  "bar.chooseMode": "Elegir modo",
  "bar.size": "Tamaño",
  "bar.chooseSize": "Elegir tamaño",
  "bar.currency": "Moneda",
  "bar.colors": "Colores",
  "bar.lines": "Líneas",
  "bar.h24": "24 h",
  "bar.symbols": "Símbolos",
  "bar.shapes": "Formas",
  "bar.digits": "Números",
  "bar.character": "Personaje",
  "bar.chooseCharacter": "Elegir personaje",
  "bar.thisCardOnly": "Solo para esta ficha",
  "bar.setFavorite": "Poner como favorito de {name}",
  "bar.saveProfileFailed": "No se ha podido guardar el perfil",

  "bar.answer": "Respuesta",
  "bar.chooseAnswer": "Elegir respuesta",
} satisfies Translation<typeof source>;

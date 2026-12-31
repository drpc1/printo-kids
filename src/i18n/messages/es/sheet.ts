import type { Translation } from "../../message.ts";
import type { sheet as source } from "../pl/sheet.ts";

// The printed texts in Spanish, chosen and measured in phase 1 of S-74. Some of them use the whole limit of their card,
// so measure a changed text again (context/changes/spanish-version/decisions.md says how).
export const sheet = {
  "sheet.label.start": "Inicio",
  "sheet.label.finish": "Meta",

  "sheet.symetria.instruction": "Dibuja la otra mitad, como en un espejo.",
  "sheet.sekwencje.instruction": "¿Qué va en la casilla vacía? Complétala.",
  "sheet.sudoku.instruction": "Completa las casillas vacías. No repitas nada en filas, columnas ni bloques.",
  "sheet.sudoku.use": "Usa:",
  "sheet.nonogram.instruction": "Colorea según los números. ¿Qué se esconde?",
  "sheet.nonogram.latwy.instruction": "Colorea cada fila según las pistas.",
  "sheet.dyktando.instruction": "Empieza en el punto. Dibuja por las líneas siguiendo las flechas.",
  "sheet.pieniadze.instruction": "¿Dónde hay más dinero? Escribe <, > o =.",
  "sheet.niepasuje.instruction": "¿Cuál es el intruso? Rodéalo.",
  "sheet.kopiuj.instruction": "Copia el dibujo en la cuadrícula vacía.",
  "sheet.krzyzowka.instruction": "Completa las cuentas en horizontal y en vertical.",
  "sheet.odnajmniejszego.instruction": "Numera de menor a mayor. Usa números o puntos.",
  "sheet.cienie.instruction": "Une cada dibujo con su sombra.",

  "sheet.szlaczki.dots.instruction": "Repasa los puntos con el lápiz.",
  "sheet.szlaczki.dotsThenFree.instruction": "Repasa los puntos y luego sigue sin ayuda.",
  "sheet.szlaczki.line.instruction": "Continúa la cenefa hasta el final de la línea.",

  "sheet.liczby.byOne.instruction": "Sigue los números 1, 2, 3… del inicio a la meta.",
  "sheet.liczby.byTwo.instruction": "Cuenta de 2 en 2: 2, 4, 6… del inicio a la meta.",
  "sheet.liczby.byFive.instruction": "Cuenta de 5 en 5: 5, 10, 15… del inicio a la meta.",

  "sheet.zegar.odczytaj.instruction": "¿Qué hora es? Escríbela debajo del reloj.",
  "sheet.zegar.dorysuj.instruction": "Dibuja las agujas: la corta y la larga.",
  "sheet.zegar.polacz.instruction": "Une cada reloj con su hora.",
  // Spanish has no separate word for the evening.
  "sheet.zegar.partOfDay.morning": "de la mañana",
  "sheet.zegar.partOfDay.afternoon": "de la tarde",
  "sheet.zegar.partOfDay.evening": "de la tarde",
  "sheet.zegar.partOfDay.night": "de la noche",
  "sheet.zegar.partOfDay.smallHours": "de la madrugada",

  "sheet.kodowanie.zapisz.instruction": "Busca el camino más corto a la meta. Escribe una flecha por cada paso.",
  "sheet.kodowanie.zapisz.instructionGrouped":
    "Escribe el camino más corto a la meta. Pon el número de casillas y la flecha.",
  "sheet.kodowanie.wykonaj.instruction": "Sigue las flechas. Rodea el dibujo al que llegas.",

  // Policz: by the answer mode on levels 1-2; the last one on levels 3-4.
  "sheet.policz.kropki.instruction": "Cuenta los dibujos. Dibuja el mismo número de puntos.",
  "sheet.policz.zakresl.instruction": "Cuenta los dibujos. Rodea cuántos hay.",
  "sheet.policz.wpisz.instruction": "Cuenta los dibujos. Escribe cuántos hay.",
  "sheet.policz.wymieszane.instruction": "Cuenta los dibujos iguales. Escribe cuántos hay.",
  // "Sklepik": one instruction for every level.
  "sheet.sklepik.instruction": "¿Cuánto pagas? Une cada precio con el dinero que necesitas.",
} satisfies Translation<typeof source>;

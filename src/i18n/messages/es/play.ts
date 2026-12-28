import type { Translation } from "../../message.ts";
import type { play as source } from "../pl/play.ts";

export const play = {
  "play.open": "Resolver en pantalla",
  "play.title": "En pantalla: {title}",
  "play.readInstruction": "Leer la instrucción",
  "play.readWord": "Leer: {word}",
  "play.exit": "Salir",
  "play.leave.title": "La partida no ha terminado. ¿Salir?",
  "play.leave.description": "El tablero no se guardará.",
  "play.leave.stay": "Seguir jugando",
  "play.newCard": "Ficha nueva",
  "play.newBoard": "Tablero nuevo",
  "play.check": "Comprobar",
  "play.eraser": "Goma",

  "play.card": "Ficha",
  "play.board": "Tablero",
  "play.wholeBoard": "Tablero completo",

  "play.keypad": "Teclado numérico",
  "play.keypad.erase": "Borrar",
  "play.keypad.done": "Listo",
  "play.keypad.next": "Siguiente",

  // It follows words of both genders and numbers ("casilla", "hora", "minutos"), so it is not "vacía".
  "play.empty": "sin rellenar",
  "play.row": "Fila {row}",
  "play.gridCell": "Fila {row}, columna {column}",
  "play.numberCell": "{value}, fila {row}, columna {column}",
  "play.sudokuCell": "Fila {row}, columna {column}: {value}",
  "play.sudokuCellGiven": "Fila {row}, columna {column}: {value}, ya puesto",
  "play.sequenceField": "Fila {row}, casilla {field}: {value}",
  "play.field": "Casilla {number}",
  "play.fieldWithValue": "Casilla {number}: {value}",
  "play.picture": "Dibujo {number}",
  "play.pictureInRow": "Dibujo {row}.{position}",
  "play.shadow": "Sombra {number}",
  "play.dial": "Reloj de agujas {number}",
  "play.previousDial": "Reloj anterior",
  "play.nextDial": "Reloj siguiente",
  "play.digitalClock": "Reloj digital {number}",
  "play.clockHours": "Reloj de agujas {number}, hora: {value}",
  "play.clockMinutes": "Reloj de agujas {number}, minutos: {value}",
  // "Policz": a row or, on the mixed levels, a kind of picture; {value} is the child's answer or "empty".
  "play.count.row": "Fila {number}: {value}",
  "play.count.kind": "Clase {number}: {value}",
  "play.count.previousRow": "Fila anterior",
  "play.count.nextRow": "Fila siguiente",
  "play.count.dots": "Recuadro para los puntos",

  "play.sign.less": "Menor que",
  "play.sign.equal": "Igual",
  "play.sign.greater": "Mayor que",

  "play.arrow.right": "Flecha a la derecha",
  "play.arrow.left": "Flecha a la izquierda",
  "play.arrow.up": "Flecha hacia arriba",
  "play.arrow.down": "Flecha hacia abajo",

  "shape.circle": "círculo",
  "shape.square": "cuadrado",
  "shape.triangle": "triángulo",
  "shape.star": "estrella",
  "shape.heart": "corazón",
  "shape.cross": "cruz",
  "shape.arrow": "flecha",
  "shape.diamond": "rombo",
  "shape.moon": "luna",
  "shape.drop": "gota",

  "speech.pieniadze.instruction": "¿Dónde hay más dinero? Pon el signo: mayor, menor o igual.",
  "speech.niepasuje.instruction": "Elige el intruso de cada fila.",
  "speech.odnajmniejszego.instruction": "Ordena los dibujos de menor a mayor. Arrástralos con el dedo.",
  "speech.liczby.byOne.instruction":
    "Pasa el dedo por los números: uno, dos, tres, y así desde el inicio hasta la meta.",
  "speech.liczby.byTwo.instruction": "Cuenta de dos en dos: dos, cuatro, seis, y así desde el inicio hasta la meta.",
  "speech.liczby.byFive.instruction":
    "Cuenta de cinco en cinco: cinco, diez, quince, y así desde el inicio hasta la meta.",
  "speech.kodowanie.wykonaj.instruction": "Traza el camino que indican las flechas.",
  "speech.policz.kropki.instruction": "Cuenta los dibujos. Pon el mismo número de puntos.",
  "speech.policz.zakresl.instruction": "Cuenta los dibujos. Elige cuántos hay.",
} satisfies Translation<typeof source>;

import type { Translation } from "../../message.ts";
import type { pages as source } from "../pl/pages.ts";

export const pages = {
  "page.home.subtitle": "Elige un tipo de ficha e imprímela en A4.",

  "card.cienie.description":
    "El niño une con una línea cada dibujo en color con su sombra negra. En la hoja hay dos columnas: a la izquierda los dibujos y a la derecha sus sombras en otro orden, cada uno con un punto, y ninguna sombra está en la misma fila que su dibujo. El nivel cambia el número de parejas y el parecido entre los dibujos: desde cosas muy distintas hasta variantes de una misma cosa o una sola cosa en distintas posturas. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces toca un dibujo y después su sombra, y entre los dos aparece una línea; comprueba la ficha con el botón ✓ y, si todo está bien, el personaje lo celebra.",
  "card.dyktando.description":
    "El niño dibuja por las líneas de la cuadrícula siguiendo las flechas y el número de casillas, y al final descubre el contorno de un objeto. En la hoja hay una cuadrícula vacía con un punto de inicio y una lista de instrucciones, por ejemplo «3 →». La ficha no revela qué va a aparecer.",
  "card.kodowanie.description":
    "Según el modo, el niño escribe con flechas el camino más corto del personaje a la meta, o sigue las flechas dadas y rodea el dibujo en el que termina el camino. En la hoja hay una cuadrícula con obstáculos grises, el personaje en la casilla de inicio, una bandera en la meta y casillas para las flechas, o bien tres dibujos. El nivel cambia el tamaño de la cuadrícula, la longitud del camino y los giros, y en el más alto se escribe «3 →». Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces pone las flechas del camino en las casillas de debajo de la cuadrícula, o toca el dibujo al que llevan las flechas, y comprueba la ficha con el botón ✓; el personaje recorre la cuadrícula y, si todo está bien, lo celebra.",
  "card.krzyzowka.description":
    "El niño completa las casillas vacías de un crucigrama en el que cuentas como «3 + 4 = 7» van hacia la derecha o hacia abajo y se cruzan en números comunes. En la hoja, cada número y cada signo tiene su casilla; algunos números ya están escritos y los demás se pueden calcular sin adivinar. El nivel cambia el tipo de operaciones, el número más alto y el tamaño del crucigrama. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces toca una casilla vacía, escribe el número con el teclado numérico y comprueba la ficha con el botón ✓; si todo está bien, el personaje lo celebra. En el móvil, al tocar una casilla pequeña se amplía el tablero.",
  "card.pieniadze.description":
    "El niño compara dos montones de monedas y billetes para ver en cuál hay más dinero y escribe entre ellos «<», «>» o «=». En la hoja hay cinco filas con dos montones y una casilla vacía en medio, y el valor aparece como número en cada moneda y cada billete. Se puede elegir entre euros, eslotis, dólares y libras, y el nivel cambia las monedas y los billetes, el total de cada montón y si la cantidad de piezas engaña. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces toca en cada fila «<», «>» o «=» y comprueba la ficha con el botón ✓; si todo está bien, el personaje lo celebra.",
  "card.niepasuje.description":
    "El niño rodea en cada fila el dibujo que no cumple la regla: tiene otra forma, otro tamaño, otra cantidad u otro color, o es otro tipo de objeto. En la hoja hay cinco o seis filas de dibujos enmarcados y en cada una hay una sola respuesta. El nivel cambia el número de dibujos, los tipos de reglas y cuántas características despistan; los colores se activan aparte. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces toca en cada fila el intruso y comprueba la ficha con el botón ✓; si todo está bien, el personaje lo celebra.",
  "card.labirynt.description":
    "El niño va con el dedo o con un lápiz desde el inicio, arriba, hasta la meta, abajo. En la hoja hay un laberinto con un solo camino correcto, y el personaje elegido está junto al inicio. El nivel cambia la anchura de los pasillos y la longitud del camino.",
  "card.liczby.description":
    "El niño dibuja el camino del inicio a la meta por casillas vecinas con números consecutivos, hacia la derecha, la izquierda, arriba o abajo, nunca en diagonal, y evita los números trampa. En la hoja hay una cuadrícula llena de números: el inicio en la esquina superior izquierda y la meta en la inferior derecha, las dos con un borde grueso, y hay un solo camino. El nivel cambia el tamaño de la cuadrícula, hasta qué número se llega y si se cuenta de 1 en 1, de 2 en 2 o de 5 en 5. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces toca las casillas una a una desde el inicio, o pasa el dedo por ellas, y comprueba el camino con el botón ✓; si todo está bien, el personaje lo celebra.",
  "card.nonogram.description":
    "El niño colorea casillas según los números de las filas y las columnas y al final descubre un dibujo. En la hoja hay una cuadrícula vacía con números; en el nivel fácil hay pistas junto a las filas en lugar de números en las columnas. La ficha no revela qué se esconde.",
  "card.odnajmniejszego.description":
    "El niño numera los dibujos de cada fila de menor a mayor: escribe 1, 2, 3… en la casilla vacía de debajo del dibujo o pinta ese número de puntos. En la hoja hay varias filas, cada una con el mismo dibujo (un icono, una forma o una ilustración) en tres, cuatro o cinco tamaños desordenados sobre una misma línea. El nivel cambia el número de dibujos y de filas y lo poco que se diferencian los tamaños; con los colores activados, cada fila tiene un solo color. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces arrastra los dibujos de la fila y los coloca entre los demás hasta que quedan de menor a mayor, y comprueba la ficha con el botón ✓; si todo está bien, el personaje lo celebra.",
  "card.sekwencje.description":
    "El niño escribe o dibuja lo que falta en varias series de formas y números. En la hoja hay varias filas de casillas, algunas vacías, y cada serie tiene una sola respuesta correcta. El nivel cambia la longitud de las series y el tipo de reglas. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces pone formas y números en las casillas vacías con un toque y comprueba la ficha con el botón ✓; si todo está bien, el personaje lo celebra.",
  "card.kopiuj.description":
    "El niño copia un dibujo negro de una cuadrícula en la cuadrícula vacía de al lado, coloreando las mismas casillas. En la hoja hay dos cuadrículas del mismo tamaño: en la izquierda está el dibujo terminado y la derecha está vacía. El nivel cambia el tamaño de la cuadrícula y los detalles del dibujo, y con la categoría eliges el tipo de objetos; la ficha no revela qué es.",
  "card.sudoku.description":
    "El niño completa las casillas vacías de un tablero de 4×4, 6×6 o 9×9 sin repetir ninguna forma ni ningún número en la misma fila, columna o bloque; si se juega con formas, debajo del tablero están las que hay que usar, y el tamaño y el nivel se eligen por separado. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces pone las formas o los números con un toque y comprueba el tablero con el botón ✓; si todo está bien, el personaje lo celebra.",
  "card.symetria.description":
    "El niño dibuja la otra mitad de un objeto como reflejo de la primera. En la hoja hay una cuadrícula con un eje de simetría y, a un lado, la mitad de un cohete, un robot, una fresa u otro objeto. Los colores se activan aparte.",
  "card.szlaczki.description":
    "El niño repasa los puntos con el lápiz o continúa la cenefa de muestra. En la hoja hay entre cuatro y siete filas de cenefas, según el nivel. El nivel cambia el tipo de ejercicio, las cenefas y el número de filas, y en los niveles más altos puedes activar y desactivar las líneas de ayuda.",
  "card.zegar.description":
    "Según el modo, el niño lee la hora en un reloj de agujas y la escribe debajo, dibuja las agujas para la hora indicada debajo de un reloj vacío o une con una línea un reloj de agujas con uno digital. En la hoja hay relojes con los números del 1 al 12: seis para leer y dibujar, y cinco para unir. El nivel cambia los minutos, desde las horas en punto hasta minuto a minuto, y con «24 h» debajo del reloj aparece el momento del día. En los modos «Leer» y «Unir» puedes tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. En «Leer», escribe la hora y los minutos con el teclado numérico; en «Unir», toca un reloj de agujas y después su reloj digital, y entre los dos aparece una línea. Comprueba la ficha con el botón ✓ y, si todo está bien, el personaje lo celebra.",

  "page.cienie.description": "Genera la ficha «Sombras» e imprímela en A4.",
  "page.dyktando.description": "Genera un dictado gráfico e imprímelo en A4.",
  "page.kodowanie.description": "Genera una ficha de caminos con flechas e imprímela en A4.",
  "page.krzyzowka.description": "Genera un crucigrama matemático e imprímelo en A4.",
  "page.pieniadze.description": "Genera la ficha «Dónde hay más dinero» e imprímela en A4.",
  "page.niepasuje.description": "Genera la ficha «Busca el intruso» e imprímela en A4.",
  "page.labirynt.description": "Genera un laberinto e imprímelo en A4.",
  "page.liczby.description": "Genera un laberinto numérico e imprímelo en A4.",
  "page.nonogram.description": "Genera un nonograma e imprímelo en A4.",
  "page.odnajmniejszego.description": "Genera la ficha «De menor a mayor» e imprímela en A4.",
  "page.sekwencje.description": "Genera una ficha de secuencias e imprímela en A4.",
  "page.kopiuj.description": "Genera la ficha «Copia el dibujo» e imprímela en A4.",
  "page.sudoku.description": "Genera un sudoku e imprímelo en A4.",
  "page.symetria.description": "Genera una ficha de simetría e imprímela en A4.",
  "page.szlaczki.description": "Genera una ficha de grafomotricidad e imprímela en A4.",
  "page.zegar.description": "Genera una ficha con relojes e imprímela en A4.",
} satisfies Translation<typeof source>;

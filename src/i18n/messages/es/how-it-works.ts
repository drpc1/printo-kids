import type { Translation } from "../../message.ts";
import type { howItWorks as source } from "../pl/how-it-works.ts";

export const howItWorks = {
  "howItWorks.pageTitle": "PrintoKids - Cómo funciona",
  "howItWorks.heading": "Cómo funciona",
  "howItWorks.group.settings": "Ajustes y reglas",
  "howItWorks.group.cards": "Fichas",
  "howItWorks.group.goodToKnow": "Conviene saber",
  "howItWorks.openCard": "Abrir: {title}",

  "howItWorks.onScreen.title": "Fichas en pantalla",
  "howItWorks.onScreen.intro":
    "Algunas fichas se pueden resolver en la pantalla del móvil, la tableta o el ordenador, sin imprimir. Tú eliges la ficha, el nivel y los ajustes, generas la ficha, tocas «Resolver en pantalla» y le das el dispositivo al niño. El juego ocupa toda la pantalla y no tiene textos para leer. Para salir, usa la flecha de la esquina superior izquierda o el botón Atrás; si la partida no ha terminado, antes se te pedirá confirmación.",
  "howItWorks.onScreen.play":
    "El niño toca las respuestas y comprueba la ficha con el botón ✓; si todo está bien, el personaje elegido lo celebra. El juego no guarda nada, ni en el perfil ni en el dispositivo, y la ficha se puede imprimir como siempre.",
  "howItWorks.onScreen.speaker":
    "Si el navegador tiene una voz en español, junto a la flecha de salida hay un botón con un altavoz: al tocarlo, se lee en voz alta la instrucción de la ficha, y al tocarlo otra vez, la lectura se detiene. En la ficha «El reloj» con horas de 24 h, un altavoz pequeño lee también el momento del día, por ejemplo «de la mañana». Sin una voz en español no hay altavoces.",
  "howItWorks.onScreen.cards":
    "En el catálogo, estas fichas llevan la etiqueta «{tag}» en la miniatura, y el interruptor «{switch}», encima del catálogo, muestra solo esas fichas; se puede combinar con la habilidad elegida. Ahora mismo son: {titles}.",

  "howItWorks.character.title": "Personaje e imagen propia",
  "howItWorks.character.onCards":
    "En el laberinto, el personaje está junto al inicio. En las demás fichas está junto a la instrucción y la «dice» en un bocadillo. El personaje es un adorno: no cambia el ejercicio, la respuesta ni la dificultad, y se imprime en color.",
  "howItWorks.character.ownImage":
    "En lugar de un personaje del catálogo, puedes elegir «Imagen propia» en la lista de personajes: en «Personaje», en la barra de la ficha, al crear un perfil y al elegir el personaje favorito. Elige un archivo de tu dispositivo, por ejemplo una foto del niño o un dibujo suyo (JPEG, PNG, WebP o HEIC, hasta 8 MB). La imagen se queda en el navegador y no se envía a ningún servidor. También puede ser el personaje favorito del perfil.",

  "howItWorks.levels.title": "Niveles",
  "howItWorks.levels.rules":
    "El nivel se elige en la barra de cada ficha. Una ficha tiene los niveles fácil, medio y difícil, o bien números (Nivel 1, 2, 3…). Cada nivel lleva una breve descripción de lo que cambia. Los niveles no evalúan al niño, y los números y los nombres no se pueden comparar entre fichas. Solo en las fichas «Laberinto», «Simetría», «Secuencias» y «Dictado gráfico» se indica una edad habitual, como orientación para la primera elección. Los niveles de cada ficha están más abajo, en el grupo «Fichas».",

  "howItWorks.profile.title": "Perfil del niño y personaje favorito",
  "howItWorks.profile.remembers":
    "Un perfil es un nombre y un personaje favorito. El perfil guarda automáticamente los ajustes de la barra de cada ficha (nivel, colores, categoría y otros), así que en la próxima visita la barra estará como la última vez. Cada cambio se guarda al momento, sin ningún botón «Guardar». Sin perfil, el dispositivo recuerda los últimos ajustes de cada ficha por separado. Para imprimir no hace falta un perfil.",
  "howItWorks.profile.favorite":
    "El personaje favorito solo cambia si lo cambias tú: en la ventana del perfil o con «Poner como favorito», debajo de la lista de personajes de la barra. Si eliges otro personaje en la barra, solo se usa hasta el final de tu visita a esa página; la próxima vez vuelve el favorito.",

  "howItWorks.seasons.title": "Estaciones del año y ocasiones especiales",
  "howItWorks.seasons.windows":
    "Algunos personajes y categorías de objetos solo aparecen en las listas en sus fechas, según el día que marca el dispositivo. En primavera (del 1 de marzo al 31 de mayo) están la cigüeña, la mariposa y la abeja; en verano (del 1 de junio al 31 de agosto), la mariquita y el cangrejo; en otoño (del 1 de septiembre al 30 de noviembre), el erizo, el zorro y la ardilla. Del 1 de diciembre al 6 de enero se suman Papá Noel y el reno, y en las fichas «Simetría», «Nonograma», «Dictado gráfico» y «Copia el dibujo» aparece la categoría «Navidad». Del 1 de diciembre a finales de febrero están también el muñeco de nieve, el pingüino y el oso polar, además de la categoría «Invierno». Del 1 de marzo al 31 de mayo aparece también la categoría «Primavera» (huevo de Pascua, croco, margarita, colmena, tulipán, mariquita, cigüeña y regadera) y, del 1 de junio al 31 de agosto, la categoría «Verano» (sol, sandía, sombrilla, estrella de mar, tienda de campaña, cangrejo, velero, cubo con pala y flamenco, y también fresa, piña, faro y cucurucho de helado).",
  // The dates are the same in every language. Days that Spain keeps on other dates (mothers, fathers, grandparents,
  // children) are not named here, only their characters and dates (S-74, question 11 of the plan).
  "howItWorks.seasons.events":
    "En torno a algunas ocasiones especiales, la lista tiene más personajes, desde dos semanas antes hasta el día siguiente: la abuela y el abuelo (del 7 al 23 de enero), el osito y Cupido (San Valentín, del 31 de enero al 15 de febrero), el conejito y el pollito (Pascua, del 8 de marzo al 30 de abril), mamá (del 12 al 27 de mayo), el osito con globo (del 18 de mayo al 2 de junio), papá (del 9 al 24 de junio), el búho y el niño y la niña con mochila (la vuelta al cole, del 15 de agosto al 7 de septiembre), y el fantasma, el murciélago y la araña en su hilo (Halloween, del 17 de octubre al 1 de noviembre). El osito está en la lista también del 11 al 26 de noviembre.",
  "howItWorks.seasons.outside":
    "Fuera de sus fechas, un personaje no está en la lista, pero se conserva si es el favorito guardado o el último que se ha usado. La opción «Todas» elige durante todo el año entre todos los objetos del catálogo.",

  "howItWorks.data.title": "Tus datos",
  "howItWorks.data.onDevice":
    "Los perfiles, los ajustes de las fichas y la imagen propia se quedan en el navegador de este dispositivo. La aplicación no tiene cuentas y no los envía a ningún servidor.",
  "howItWorks.data.speaker":
    "El altavoz lee la frase fija de la instrucción con la voz del navegador. Si el dispositivo no tiene una voz local en español, el navegador puede enviar esa frase a su servicio de voz, y la frase puede revelar el nivel y el modo de la ficha. Lo mismo ocurre con el momento del día en la ficha «El reloj». La aplicación no le transmite el perfil, el nombre ni otros ajustes.",
} satisfies Translation<typeof source>;

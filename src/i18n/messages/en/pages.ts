import type { Translation } from "../../message.ts";
import type { pages as source } from "../pl/pages.ts";

export const pages = {
  "page.home.subtitle": "Choose a card and print it.",

  "card.cienie.description":
    "The child draws a line from a colourful picture to its black shadow. The sheet has two columns: the pictures on the left and their shadows on the right in a different order, each with a dot, and no shadow stands in the same row as its picture. The level changes the number of pairs and how alike the pictures are: from completely different things to variants of one thing and one thing in different poses. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps a picture, then its shadow, and a line appears between them; they check the card with the ✓ button, and the character praises a correct answer.",
  "card.dyktando.description":
    "The child draws along the lines of the grid following the arrows and the numbers of squares, and at the end discovers the outline of an object. The sheet has an empty grid with a starting dot and a list of instructions, for example ‘3 →’. The card does not give away what the drawing will be.",
  "card.kodowanie.description":
    "Depending on the mode, the child writes the character’s shortest route to the finish in arrows, or follows the given arrows and circles the picture where the route ends. The sheet has a grid with grey obstacles, the character on the start square, a finish flag and boxes for the arrows or three pictures. The level changes the size of the grid, the length of the route and the turns, and at the top level adds the ‘3 →’ notation. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps the arrows of the route into the boxes under the grid or taps the picture the arrows lead to, checks the card with the ✓ button, and the character walks across the grid and praises a correct answer.",
  "card.krzyzowka.description":
    "The child fills in the empty boxes of a crossword in which sums such as ‘3 + 4 = 7’ run across or down and cross at shared numbers. On the sheet each box is a separate square, some numbers are filled in, and the rest can be worked out without guessing. The level changes the kind of sums, the largest number and the size of the crossword. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps an empty box, types the number on the number pad, checks the card with the ✓ button, and the character praises a correct answer. On a phone, tapping a small box zooms in on the board.",
  "card.pieniadze.description":
    "The child works out which of two piles of coins and notes holds more money and writes ‘<’, ‘>’ or ‘=’ between them. The sheet has five rows of two piles with an empty box in the middle, and the value is the number on each coin and note. The currency is pounds, złoty, euros or dollars, and the level changes the coins and notes, how large the totals are and whether the number of pieces is misleading. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps ‘<’, ‘>’ or ‘=’ in each row, checks the card with the ✓ button, and the character praises a correct answer.",
  "card.niepasuje.description":
    "In each row the child circles the picture that breaks the rule of the row: it has a different shape, size, number, colour or kind of object from the rest. The sheet has five or six rows of pictures in frames, and each row has one answer. The level changes the number of pictures, the kinds of rules and how many features are there to mislead; you switch colours on separately. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps the picture that does not fit in each row, checks the card with the ✓ button, and the character praises a correct answer.",
  "card.labirynt.description":
    "The child traces a way with a finger or a crayon from the start at the top to the finish at the bottom. The sheet has a maze with one correct route, and the chosen character stands at the start. The level changes the width of the paths and the length of the route.",
  "card.liczby.description":
    "The child draws a route from the start to the finish across neighbouring squares with consecutive numbers, right, left, up or down, never diagonally, and avoids the trap numbers. The sheet has a grid full of numbers: the start in the top left corner and the finish in the bottom right, both in a thick frame, and there is only one route. The level changes the size of the grid, the range of numbers and whether you count in ones, twos or fives. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps the squares one after another from the start or traces over them with a finger, checks the route with the ✓ button, and the character praises a correct answer.",
  "card.nonogram.description":
    "The child colours in squares following the numbers by the rows and columns, and once it is solved discovers a picture. The sheet has an empty grid with numbers, and at the easy level small colour clues by the rows instead of numbers by the columns. The card does not give away what is hidden.",
  "card.odnajmniejszego.description":
    "The child numbers the pictures in a row from the smallest to the largest: writes 1, 2, 3… in the empty box under each picture or draws that many dots. The sheet has a few rows, each with the same picture (an icon, a shape or a drawing) in three, four or five sizes in a mixed-up order, standing on a shared line. The level changes the number of pictures and rows and how little the sizes differ; with colours switched on, each row has its own crayon colour. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then drags the pictures in a row and drops them between the others until they stand from the smallest, checks the card with the ✓ button, and the character praises a correct answer.",
  "card.sekwencje.description":
    "The child writes or draws the missing items in a few sequences of shapes and numbers. The sheet has a few rows of boxes, some of them empty, and each sequence has one correct answer. The level changes the length of the sequences and the kind of rules. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps shapes and numbers into the empty boxes, checks the card with the ✓ button, and the character praises a correct answer.",
  "card.kopiuj.description":
    "The child copies a black picture from one grid onto the empty grid next to it by colouring in the same squares. The sheet has two grids of the same size: the left one holds the finished picture and the right one is empty. The level changes the size of the grid and how detailed the picture is, and the category chooses the kind of objects; the card does not give away what the picture is.",
  "card.sudoku.description":
    "The child fills in the empty squares of a 4×4, 6×6 or 9×9 board so that no shape or number repeats in a row, column or box; with shapes, a list of the shapes to use is under the board, and you choose the size and the level separately. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps shapes or numbers into place, checks the board with the ✓ button, and the character praises a correct answer.",
  "card.symetria.description":
    "The child draws the second half of an object as a mirror image of the first. The sheet has a grid with a line of symmetry, and on one side of it half of a rocket, a robot, a strawberry or another object is drawn. You switch colours on separately.",
  "card.szlaczki.description":
    "The child traces over the dots with a pencil or carries on the pattern shown. The sheet has rows of patterns, from four to seven depending on the level. The level changes the mode, the patterns and the number of rows, and at the higher levels you switch the guide lines on and off.",
  "card.zegar.description":
    "Depending on the mode, the child reads the time on a clock face with hands and writes it under the clock, draws the hands for the time given under an empty face, or draws a line from a clock face to a digital clock. The sheet has clock faces with the numbers 1–12: six for reading and drawing, five for matching. The level changes the minutes, from whole hours to every minute, and with ‘24 h’ switched on the time of day stands under the face. In reading and matching modes you can tap ‘Solve on screen’ and hand the child a phone, tablet or computer. When reading, the child types the hour and the minutes on a number keypad; when matching, the child taps a clock face, then its digital clock, and a line appears between them. They check the card with the ✓ button and the character praises a correct answer.",

  "page.cienie.description": "Generate a ‘Shadows’ card and print it on A4 paper.",
  "page.dyktando.description": "Generate a graphic dictation card and print it on A4 paper.",
  "page.kodowanie.description": "Generate a card for coding a route with arrows and print it on A4 paper.",
  "page.krzyzowka.description": "Generate a maths crossword and print it on A4 paper.",
  "page.pieniadze.description": "Generate a ‘Which has more’ card and print it on A4 paper.",
  "page.niepasuje.description": "Generate an ‘Odd one out’ card and print it on A4 paper.",
  "page.labirynt.description": "Generate a maze and print it on A4 paper.",
  "page.liczby.description": "Generate a ‘Number maze’ and print it on A4 paper.",
  "page.nonogram.description": "Generate a nonogram and print it on A4 paper.",
  "page.odnajmniejszego.description": "Generate a ‘Smallest to largest’ card and print it on A4 paper.",
  "page.sekwencje.description": "Generate a sequences card and print it on A4 paper.",
  "page.kopiuj.description": "Generate a ‘Copy the picture’ card and print it on A4 paper.",
  "page.sudoku.description": "Generate a sudoku card and print it on A4 paper.",
  "page.symetria.description": "Generate a symmetry card and print it on A4 paper.",
  "page.szlaczki.description": "Generate a ‘Pre-writing patterns’ card and print it on A4 paper.",
  "page.zegar.description": "Generate a card with clocks and print it on A4 paper.",
} satisfies Translation<typeof source>;

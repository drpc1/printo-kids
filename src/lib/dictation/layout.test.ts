import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { LANGUAGES } from "../../i18n/languages.ts";
import { dictationPlainInstruction } from "../sheet/card-instructions.ts";
import { layoutPlainInstruction } from "../sheet/plain-instruction.ts";
import { SPEECH_BAND } from "../sheet/speech.ts";
import {
  dictationCellSize,
  layoutDictationSheet,
  type DictationSheetInput,
  type DictationSheetLayout,
} from "./layout.ts";
import { DICTATION_LEVELS, DICTATION_LEVEL_LAT6, type DictationLevel } from "./levels.ts";
import { DICTATION_ARROWS, DICTATION_SHEET, formatDictationCommand } from "./sheet.ts";

const { pageWidth, pageHeight, inset } = DICTATION_SHEET;
const ONE_LINE = DICTATION_SHEET.instructionSize;
/** The instruction of the card without a character; it does not fit on one line, so the band is two lines tall. */
const PLAIN = LANGUAGES.map(({ id }) => layoutPlainInstruction(dictationPlainInstruction(id)));
/** The same height in every language: two lines (the test below checks it). */
const [WITHOUT_CHARACTER] = PLAIN;
const LEVEL = DICTATION_LEVEL_LAT6;
const { commandsPerRow, maxCommands } = LEVEL;
const BOX_WIDTH = (pageWidth - inset * 2) / commandsPerRow;

function inputFor(level: DictationLevel, commandCount: number = level.maxCommands): DictationSheetInput {
  return {
    pageWidth,
    pageHeight,
    inset,
    columns: level.columns,
    rows: level.rows,
    cellSize: level.cellSize,
    commandCount,
    commandsPerRow: level.commandsPerRow,
    commandRowHeight: level.commandRowHeight,
    instructionSize: DICTATION_SHEET.instructionSize,
    instructionGap: DICTATION_SHEET.instructionGap,
    listGap: DICTATION_SHEET.listGap,
  };
}

const INPUT = inputFor(LEVEL);

void describe("layoutDictationSheet", () => {
  void test("the 6 lat grid is 154 by 187 on a 210 by 297 page", () => {
    const sheet = layoutDictationSheet(INPUT);

    assert.deepEqual(sheet.page, { width: pageWidth, height: pageHeight });
    assert.equal(sheet.grid.width, 154);
    assert.equal(sheet.grid.height, 187);
  });

  void test("the grid and the instruction are centered across the page", () => {
    const sheet = layoutDictationSheet(INPUT);

    assert.equal(sheet.grid.x, 28);
    assert.equal(pageWidth - (sheet.grid.x + sheet.grid.width), 28);
    assert.equal(sheet.instruction.x, 105);
  });

  void test("the largest sheet stays inside the 10 mm margin", () => {
    assertInsideMargin(layoutDictationSheet(INPUT));
  });

  void test("the block is centered down the page", () => {
    const sheet = layoutDictationSheet(INPUT);
    const above = sheet.instruction.y - DICTATION_SHEET.instructionSize / 2 - inset;
    const below = pageHeight - inset - (sheet.grid.y + sheet.grid.height);

    assert.ok(Math.abs(above - below) <= 1e-9, `${above} vs ${below}`);
  });

  void test("command boxes are in reading order without overlap", () => {
    const sheet = layoutDictationSheet(INPUT);

    assert.equal(sheet.commands.length, maxCommands);
    sheet.commands.forEach((box, index) => {
      assert.ok(Math.abs(box.x - (inset + (index % commandsPerRow) * BOX_WIDTH)) <= 1e-9);
      assert.equal(box.y, sheet.commands[0].y + Math.floor(index / commandsPerRow) * LEVEL.commandRowHeight);
      if (index === 0) return;
      const previous = sheet.commands[index - 1];
      const sameRow = box.y === previous.y;
      assert.ok(sameRow ? box.x >= previous.x + previous.width - 1e-9 : box.y >= previous.y + previous.height);
    });
  });

  void test("a final partial row is left-aligned", () => {
    const sheet = layoutDictationSheet({ ...INPUT, commandCount: 14 });

    assert.equal(sheet.commands.length, 14);
    assert.equal(sheet.commands[11].x, inset);
    assert.ok(Math.abs(sheet.commands[13].x - (inset + 2 * BOX_WIDTH)) <= 1e-9);
    assertInsideMargin(sheet);
  });

  void test("the command rows sit between the instruction and the grid", () => {
    const sheet = layoutDictationSheet(INPUT);
    const last = sheet.commands[sheet.commands.length - 1];

    assert.ok(sheet.instruction.y + DICTATION_SHEET.instructionSize / 2 <= sheet.commands[0].y);
    assert.ok(last.y + last.height <= sheet.grid.y);
  });

  void test("too many commands throws", () => {
    assert.throws(() => layoutDictationSheet({ ...INPUT, commandCount: maxCommands + 1 }));
  });

  void test("a grid too wide for the margin throws", () => {
    assert.throws(() => layoutDictationSheet({ ...INPUT, columns: 18 }));
  });

  void test("every level's maxCommands is whole rows and the true maximum of its sheet", () => {
    for (const level of DICTATION_LEVELS) {
      assert.equal(level.maxCommands % level.commandsPerRow, 0, level.id);
      assertInsideMargin(layoutDictationSheet(inputFor(level)));
      assert.throws(() => layoutDictationSheet(inputFor(level, level.maxCommands + level.commandsPerRow)), Error);
    }
  });
});

void describe("formatDictationCommand", () => {
  void test("writes the length and the arrow", () => {
    assert.equal(formatDictationCommand({ direction: "right", length: 3 }), "3 →");
    assert.equal(formatDictationCommand({ direction: "left", length: 1 }), "1 ←");
    assert.equal(formatDictationCommand({ direction: "up", length: 2 }), "2 ↑");
    assert.equal(formatDictationCommand({ direction: "down", length: 4 }), "4 ↓");
    assert.equal(Object.keys(DICTATION_ARROWS).length, 4);
  });
});

function assertInsideMargin(sheet: DictationSheetLayout): void {
  const maxX = pageWidth - inset;
  const maxY = pageHeight - inset;

  assert.ok(sheet.instruction.y - DICTATION_SHEET.instructionSize / 2 >= inset - 1e-9);
  for (const box of sheet.commands) {
    assert.ok(box.x >= inset - 1e-9 && box.x + box.width <= maxX + 1e-9);
    assert.ok(box.y >= inset && box.y + box.height <= maxY);
  }
  assert.ok(sheet.grid.x >= inset && sheet.grid.x + sheet.grid.width <= maxX);
  assert.ok(sheet.grid.y >= inset && sheet.grid.y + sheet.grid.height <= maxY + 1e-9);
}

void describe("dictationCellSize and the speech band", () => {
  function sizeInput(level: DictationLevel, commandCount: number) {
    return {
      pageHeight,
      inset,
      nominal: level.cellSize,
      rows: level.rows,
      commandCount,
      commandsPerRow: level.commandsPerRow,
      commandRowHeight: level.commandRowHeight,
      instructionGap: DICTATION_SHEET.instructionGap,
      listGap: DICTATION_SHEET.listGap,
    };
  }

  void test("with a one-line instruction and no character the level keeps its own cell size", () => {
    for (const level of DICTATION_LEVELS) {
      assert.equal(dictationCellSize(sizeInput(level, level.maxCommands), ONE_LINE), level.cellSize);
    }
  });

  void test("the plain instruction of Dyktando graficzne is two lines, taller than the one line the levels were made for", () => {
    for (const layout of PLAIN) {
      assert.equal(layout.lines.length, 2);
      assert.equal(layout.height, WITHOUT_CHARACTER.height);
    }
    assert.ok(WITHOUT_CHARACTER.height > ONE_LINE);
  });

  void test("without a character a two-line instruction fits every level inside the margin and keeps 85% of its cell", () => {
    for (const level of DICTATION_LEVELS) {
      const cell = dictationCellSize(sizeInput(level, level.maxCommands), WITHOUT_CHARACTER.height);
      const sheet = layoutDictationSheet({
        ...inputFor(level),
        cellSize: cell,
        instructionSize: WITHOUT_CHARACTER.height,
      });

      assert.ok(cell >= level.cellSize * 0.85, `${level.id} cell ${cell}`);
      assert.ok(cell <= level.cellSize, level.id);
      assert.ok(sheet.grid.y + sheet.grid.height <= pageHeight - inset + 1e-9, `${level.id} grid bottom`);
      assert.ok(sheet.instruction.y - WITHOUT_CHARACTER.height / 2 >= inset - 1e-9, `${level.id} top`);
    }
  });

  void test("a short command list keeps the nominal cell under a two-line instruction too", () => {
    const [easy] = DICTATION_LEVELS;

    assert.equal(dictationCellSize(sizeInput(easy, 12), WITHOUT_CHARACTER.height), easy.cellSize);
  });

  void test("every level with a full command list fits inside the margin and keeps at least 85% of its cell", () => {
    for (const level of DICTATION_LEVELS) {
      const cell = dictationCellSize(sizeInput(level, level.maxCommands), SPEECH_BAND.characterSize);
      const sheet = layoutDictationSheet({
        ...inputFor(level),
        cellSize: cell,
        instructionSize: SPEECH_BAND.characterSize,
      });

      assert.ok(cell >= level.cellSize * 0.85, `${level.id} cell ${cell}`);
      assert.ok(sheet.grid.y + sheet.grid.height <= pageHeight - inset + 1e-9, `${level.id} grid bottom`);
      assert.ok(sheet.instruction.y - SPEECH_BAND.characterSize / 2 >= inset - 1e-9, `${level.id} band top`);
    }
  });

  void test("the sizes of a full list are 12.7, 10.5 and 7.2 mm", () => {
    assert.deepEqual(
      DICTATION_LEVELS.map((level) =>
        dictationCellSize(sizeInput(level, level.maxCommands), SPEECH_BAND.characterSize),
      ),
      [12.7, 10.5, 7.2],
    );
  });

  void test("a short command list keeps the nominal cell: 33 commands on easy, 44 on medium", () => {
    const [easy, medium] = DICTATION_LEVELS;

    assert.equal(dictationCellSize(sizeInput(easy, 33), SPEECH_BAND.characterSize), easy.cellSize);
    assert.equal(dictationCellSize(sizeInput(medium, 44), SPEECH_BAND.characterSize), medium.cellSize);
    assert.ok(dictationCellSize(sizeInput(easy, 34), SPEECH_BAND.characterSize) < easy.cellSize);
  });

  void test("the hard level shrinks to 7.5 mm with five rows of commands and to 7.2 mm with six", () => {
    const hard = DICTATION_LEVELS[2];

    assert.equal(dictationCellSize(sizeInput(hard, 70), SPEECH_BAND.characterSize), 7.5);
    assert.equal(dictationCellSize(sizeInput(hard, 84), SPEECH_BAND.characterSize), 7.2);
  });
});

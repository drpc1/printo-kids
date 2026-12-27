import { Arrow, CentredText, Flag, Picture, StartMarker } from "@/components/CodingDrawings";
import { PlainInstruction } from "@/components/PlainInstruction";
import { CharacterInstruction } from "@/components/SpeechBand";
import type { CodingCard } from "@/lib/coding/card";
import { layoutCodingSheet, startTextSize } from "@/lib/coding/layout";
import { codingInstructionKey, codingLevelById, codingModeById } from "@/lib/coding/levels";
import { CODING_SHEET } from "@/lib/coding/sheet";
import { codingPlainInstruction } from "@/lib/sheet/card-instructions";
import { layoutPlainInstruction } from "@/lib/sheet/plain-instruction";
import { instructionBoxHeight } from "@/lib/sheet/speech";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { cardTitle } from "@/lib/cards";

const INK = CODING_SHEET.colors.ink;
const PAPER = CODING_SHEET.colors.paper;

/**
 * The "Kodowanie" card: the instruction of the mode (the character's speech band, or the plain line without a
 * character), a grid with grey obstacles, the character in the start cell (a "Start" circle without one) and then
 * either the flag and empty answer boxes under the grid (Zapisz; the first ones are filled in grey as an example) or
 * three pictures on the grid and the given arrows under it (Wykonaj). The card carries no answer, so nothing on it is
 * screen-only. Every position comes from `layoutCodingSheet`, the function the tests check.
 */
export function CodingSheet({
  card,
  cardKey,
  characterId,
  characterSrc,
}: {
  card: CodingCard;
  cardKey: string;
  characterId: string;
  characterSrc: string | null;
}) {
  const language = useLanguage();
  const sheet = CODING_SHEET;
  const level = codingLevelById(card.level);
  const mode = codingModeById(card.mode);
  const instructionKey = codingInstructionKey(level, mode);
  const plain = layoutPlainInstruction(codingPlainInstruction(language, instructionKey));
  const instructionHeight = instructionBoxHeight(characterSrc !== null, plain.height);
  const layout = layoutCodingSheet(card, instructionHeight);
  const grid = layout.grid;
  const start = layout.start;
  const startWord = t(language, "sheet.label.start");

  return (
    <svg
      viewBox={`0 0 ${layout.page.width} ${layout.page.height}`}
      className={cn(
        "aspect-[210/297] h-auto w-full ring-1 ring-[var(--foreground)] print:block print:h-[297mm] print:max-h-[297mm] print:w-[210mm] print:overflow-hidden print:ring-0",
      )}
      style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
      role="img"
      aria-label={cardTitle(language, "kodowanie")}
      data-card-key={cardKey}
    >
      <rect width={layout.page.width} height={layout.page.height} fill={PAPER} />
      {characterSrc !== null ? (
        <CharacterInstruction
          pageWidth={layout.page.width}
          inset={sheet.inset}
          top={layout.band.y}
          characterId={characterId}
          characterSrc={characterSrc}
          text={t(language, instructionKey)}
        />
      ) : (
        <PlainInstruction layout={plain} centerX={layout.page.width / 2} top={layout.band.y} />
      )}
      <g data-grid>
        {card.blocked.flatMap((row, r) =>
          row.map((blocked, c) => (
            <rect
              key={`${r}-${c}`}
              x={grid.x + c * grid.cell}
              y={grid.y + r * grid.cell}
              width={grid.cell}
              height={grid.cell}
              fill={blocked ? sheet.colors.obstacle : PAPER}
              stroke={INK}
              strokeWidth={sheet.gridStroke}
              data-obstacle={blocked ? "" : undefined}
            />
          )),
        )}
        <rect
          x={grid.x}
          y={grid.y}
          width={grid.width}
          height={grid.height}
          fill="none"
          stroke={INK}
          strokeWidth={sheet.frameStroke}
        />
      </g>
      <StartMarker
        x={start.x}
        y={start.y}
        label={startWord}
        characterSrc={characterSrc}
        characterSize={start.characterSize}
        circleRadius={start.circleRadius}
        textSize={startTextSize(startWord, grid.cell, sheet.startCircleStroke)}
        circleStroke={sheet.startCircleStroke}
      />
      {card.mode === "zapisz" ? (
        <Flag
          x={layout.goal.x}
          y={layout.goal.y}
          size={layout.goal.flagSize}
          poleStroke={Math.max(0.8, layout.goal.flagSize * 0.06)}
          outlineStroke={0.4}
        />
      ) : null}
      {layout.targets.map((target) => (
        <Picture
          key={target.kind}
          kind={target.kind}
          cx={target.cx}
          cy={target.cy}
          r={target.radius}
          strokeWidth={Math.max(0.9, target.radius * 0.12)}
        />
      ))}
      <g data-answers>
        {layout.answers.map((answer, index) => {
          const rect = answer.rect;
          const color = answer.example ? sheet.colors.example : INK;
          return (
            <g key={index} data-answer-box>
              <rect
                x={rect.x}
                y={rect.y}
                width={rect.width}
                height={rect.height}
                rx={sheet.boxRadius}
                fill={PAPER}
                stroke={INK}
                strokeWidth={sheet.boxStroke}
              />
              {!answer.filled ? null : level.grouped ? (
                <>
                  <CentredText
                    x={rect.x + rect.width * 0.3}
                    y={rect.y + rect.height / 2}
                    size={rect.height * 0.55}
                    fill={color}
                    bold
                  >
                    {String(answer.count)}
                  </CentredText>
                  <Arrow
                    cx={rect.x + rect.width * 0.68}
                    cy={rect.y + rect.height / 2}
                    length={rect.height * 0.55}
                    dir={answer.dir}
                    color={color}
                    strokeWidth={sheet.arrowStroke}
                  />
                </>
              ) : (
                <Arrow
                  cx={rect.x + rect.width / 2}
                  cy={rect.y + rect.height / 2}
                  length={rect.width * 0.6}
                  dir={answer.dir}
                  color={color}
                  strokeWidth={sheet.arrowStroke}
                />
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

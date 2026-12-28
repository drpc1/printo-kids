import { CountDrawing } from "@/components/CountDrawing";
import { PlainInstruction } from "@/components/PlainInstruction";
import { CharacterInstruction } from "@/components/SpeechBand";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { cardTitle } from "@/lib/cards";
import type { CountCard } from "@/lib/count/card";
import { pictureField, layoutCountSheet, type CountFrame } from "@/lib/count/layout";
import { countAnswerModeById, countLevelById, type CountAnswerMode } from "@/lib/count/levels";
import { COUNT_SHEET } from "@/lib/count/sheet";
import { countPlainInstruction } from "@/lib/sheet/card-instructions";
import { layoutPlainInstruction } from "@/lib/sheet/plain-instruction";
import { cn } from "@/lib/utils";

/** The frame of an answer box or of the mixed field. */
function Frame({ frame }: { frame: CountFrame }) {
  return (
    <rect
      x={frame.x}
      y={frame.y}
      width={frame.width}
      height={frame.height}
      rx={frame.radius}
      fill="none"
      stroke="var(--foreground)"
      strokeWidth={COUNT_SHEET.boxStroke}
    />
  );
}

/**
 * The "Policz" card: the instruction (the character's speech band, or the plain line without a character), then four
 * rows of one kind of picture with a place for the answer (levels 1-2), or one field of mixed pictures with a picture
 * and a box for every kind under it (levels 3-4). The card carries no answer, so nothing on it is screen-only. Every
 * position comes from `layoutCountSheet`, the function the tests check.
 */
export function CountSheet({
  card,
  cardKey,
  answerMode,
  colors,
  characterId,
  characterSrc,
}: {
  card: CountCard;
  cardKey: string;
  answerMode: CountAnswerMode;
  colors: boolean;
  characterId: string;
  characterSrc: string | null;
}) {
  const language = useLanguage();
  const sheet = COUNT_SHEET;
  const instructionKey = countLevelById(card.levelId).mixed
    ? sheet.mixedInstructionKey
    : countAnswerModeById(answerMode).instructionKey;
  const plain = layoutPlainInstruction(countPlainInstruction(language, instructionKey));
  const layout = layoutCountSheet(card, answerMode);
  const right = layout.page.width - sheet.inset;

  return (
    <svg
      viewBox={`0 0 ${layout.page.width} ${layout.page.height}`}
      className={cn(
        "aspect-[210/297] h-auto w-full ring-1 ring-[var(--foreground)] print:block print:h-[297mm] print:max-h-[297mm] print:w-[210mm] print:overflow-hidden print:ring-0",
      )}
      style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
      role="img"
      aria-label={cardTitle(language, "policz")}
      data-card-key={cardKey}
    >
      <rect width={layout.page.width} height={layout.page.height} fill="var(--card)" />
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
      {layout.dividers.map((y) => (
        <line
          key={y}
          x1={sheet.inset}
          y1={y}
          x2={right}
          y2={y}
          stroke="var(--border)"
          strokeWidth={sheet.rowDivider.stroke}
          strokeDasharray={`${sheet.rowDivider.dash} ${sheet.rowDivider.dash}`}
        />
      ))}
      {layout.pile !== null ? <Frame frame={layout.pile} /> : null}
      {layout.pictures.map((picture, index) => (
        <g key={index} data-picture={picture.group}>
          <CountDrawing pictureId={picture.pictureId} field={pictureField(picture)} colors={colors} />
        </g>
      ))}
      {layout.keys.map((picture) => (
        <g key={picture.group} data-key-picture={picture.group}>
          <CountDrawing pictureId={picture.pictureId} field={pictureField(picture)} colors={colors} />
        </g>
      ))}
      {layout.answers.map((answer, index) => (
        <g key={index} data-answer-box>
          <Frame frame={answer} />
        </g>
      ))}
      {layout.numbers.map((number) => (
        <text
          key={`${number.group}-${number.value}`}
          data-choice={number.group}
          x={number.x}
          y={number.y}
          fill="var(--foreground)"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          fontSize={sheet.choiceBox.fontSize}
          textAnchor="middle"
        >
          {number.value}
        </text>
      ))}
    </svg>
  );
}

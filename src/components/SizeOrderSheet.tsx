import { PlainInstruction } from "@/components/PlainInstruction";
import { SizeOrderRowPicture } from "@/components/SizeOrderRowPicture";
import { CharacterInstruction } from "@/components/SpeechBand";
import type { SizeOrderCard } from "@/lib/size-order/card";
import { layoutSizeOrderSheet } from "@/lib/size-order/layout";
import { SIZE_ORDER_SHEET } from "@/lib/size-order/sheet";
import { sizeOrderPlainInstruction } from "@/lib/sheet/card-instructions";
import { layoutPlainInstruction } from "@/lib/sheet/plain-instruction";
import { instructionBoxHeight } from "@/lib/sheet/speech";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { cardTitle } from "@/lib/cards";

/**
 * The printed "Od najmniejszego" card: the instruction (the chosen character says it, or the plain line), then the
 * rows. A row is one picture (icon, shape or drawing) in several sizes on a common baseline, each with an empty answer box under it. With
 * colors on a row has one crayon, so the color never says which picture is bigger. There is no answer on the sheet.
 * Every position comes from `layoutSizeOrderSheet`, the function the tests check.
 */
export function SizeOrderSheet({
  card,
  cardKey,
  colors,
  characterId,
  characterSrc,
}: {
  card: SizeOrderCard;
  cardKey: string;
  colors: boolean;
  characterId: string;
  characterSrc: string | null;
}) {
  const language = useLanguage();
  const sheet = SIZE_ORDER_SHEET;
  const plain = layoutPlainInstruction(sizeOrderPlainInstruction(language));
  const layout = layoutSizeOrderSheet(card, instructionBoxHeight(characterSrc !== null, plain.height));

  return (
    <svg
      viewBox={`0 0 ${layout.page.width} ${layout.page.height}`}
      className={cn(
        "aspect-[210/297] h-auto w-full ring-1 ring-[var(--foreground)] print:block print:h-[297mm] print:max-h-[297mm] print:w-[210mm] print:overflow-hidden print:ring-0",
      )}
      style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
      role="img"
      aria-label={cardTitle(language, "odnajmniejszego")}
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
          text={t(language, sheet.instructionKey)}
        />
      ) : (
        <PlainInstruction layout={plain} centerX={layout.page.width / 2} top={layout.band.y} />
      )}
      {card.rows.map((row, rowIndex) => {
        const rowLayout = layout.rows[rowIndex];
        const ink = colors ? `var(--symmetry-${row.crayon})` : "var(--foreground)";
        return (
          <g key={rowIndex} data-row>
            {rowIndex > 0 ? (
              <line
                x1={sheet.inset}
                y1={rowLayout.top}
                x2={layout.page.width - sheet.inset}
                y2={rowLayout.top}
                stroke="var(--border)"
                strokeWidth={sheet.rowDividerStroke}
                strokeDasharray="1.5 1.5"
              />
            ) : null}
            {rowLayout.slots.map((slot, slotIndex) => (
              <g key={slotIndex} data-picture>
                <SizeOrderRowPicture
                  picture={row.picture}
                  cx={slot.cx}
                  baseline={rowLayout.baseline}
                  height={slot.height}
                  ink={ink}
                  colors={colors}
                />
                <rect
                  x={slot.box.x}
                  y={slot.box.y}
                  width={slot.box.width}
                  height={slot.box.height}
                  rx={sheet.boxRadius}
                  fill="var(--card)"
                  stroke="var(--foreground)"
                  strokeWidth={sheet.boxStroke}
                  data-answer-box
                />
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

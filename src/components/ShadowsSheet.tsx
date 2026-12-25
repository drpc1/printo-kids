import { PlainInstruction } from "@/components/PlainInstruction";
import { CharacterInstruction } from "@/components/SpeechBand";
import type { ShadowsCard } from "@/lib/shadows/card";
import { shadowPictureById } from "@/lib/shadows/families";
import { PictureInField } from "@/components/ShadowPicture";
import { layoutShadowsSheet } from "@/lib/shadows/layout";
import { SHADOWS_SHEET } from "@/lib/shadows/sheet";
import { shadowsPlainInstruction } from "@/lib/sheet/card-instructions";
import { layoutPlainInstruction } from "@/lib/sheet/plain-instruction";
import { instructionBoxHeight } from "@/lib/sheet/speech";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { cardTitle } from "@/lib/cards";

/**
 * The printed "Cienie" card: the instruction (the chosen character says it, or the plain line), then the pairs:
 * colored pictures in the left column, their black shadows in the right column in another order, a dot on the inner
 * side of each. The pictures always print in color; there is no answer line on the sheet. Every position comes from
 * `layoutShadowsSheet`, the function the tests check.
 */
export function ShadowsSheet({
  card,
  cardKey,
  characterId,
  characterSrc,
}: {
  card: ShadowsCard;
  cardKey: string;
  characterId: string;
  characterSrc: string | null;
}) {
  const language = useLanguage();
  const sheet = SHADOWS_SHEET;
  const plain = layoutPlainInstruction(shadowsPlainInstruction(language));
  const layout = layoutShadowsSheet(card, instructionBoxHeight(characterSrc !== null, plain.height));

  return (
    <svg
      viewBox={`0 0 ${layout.page.width} ${layout.page.height}`}
      className={cn(
        "aspect-[210/297] h-auto w-full ring-1 ring-[var(--foreground)] print:block print:h-[297mm] print:max-h-[297mm] print:w-[210mm] print:overflow-hidden print:ring-0",
      )}
      style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
      role="img"
      aria-label={cardTitle(language, "cienie")}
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
      {layout.rows.map((row, index) => {
        const picture = shadowPictureById(card.pictures[index]);
        const shadow = shadowPictureById(card.pictures[card.shadowOrder[index]]);
        if (picture === undefined || shadow === undefined) {
          return null;
        }
        return (
          <g key={index} data-row={index}>
            <PictureInField picture={picture} field={row.picture} shadow={false} />
            <PictureInField picture={shadow} field={row.shadow} shadow />
            <circle cx={row.dotLeft.cx} cy={row.dotLeft.cy} r={layout.dotRadius} fill="var(--foreground)" data-dot />
            <circle cx={row.dotRight.cx} cy={row.dotRight.cy} r={layout.dotRadius} fill="var(--foreground)" data-dot />
          </g>
        );
      })}
    </svg>
  );
}

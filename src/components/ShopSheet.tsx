import { MoneyPile } from "@/components/MoneyPile";
import { PlainInstruction } from "@/components/PlainInstruction";
import { PictureInField } from "@/components/ShadowPicture";
import { CharacterInstruction } from "@/components/SpeechBand";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { cardTitle } from "@/lib/cards";
import { writeMoneyValues } from "@/lib/money/write-values";
import { shopPlainInstruction } from "@/lib/sheet/card-instructions";
import { layoutPlainInstruction } from "@/lib/sheet/plain-instruction";
import { instructionBoxHeight } from "@/lib/sheet/speech";
import { layoutShopSheet, shopPileArea, type ShopRowLayout } from "@/lib/shop/layout";
import { shopDrawingById } from "@/lib/shop/pictures";
import { SHOP_SHEET } from "@/lib/shop/sheet";
import type { ShopCard } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

/** The price tag: a rectangle with rounded right corners and a pointed left end. */
function tagPath({ tag, cy }: ShopRowLayout): string {
  const { x, y, width, height } = tag;
  const right = x + width;
  const bottom = y + height;
  const corner = SHOP_SHEET.tagCorner;
  return [
    `M ${x} ${cy}`,
    `L ${x + SHOP_SHEET.tagPoint} ${y}`,
    `H ${right - corner}`,
    `Q ${right} ${y} ${right} ${y + corner}`,
    `V ${bottom - corner}`,
    `Q ${right} ${bottom} ${right - corner} ${bottom}`,
    `H ${x + SHOP_SHEET.tagPoint}`,
    "Z",
  ].join(" ");
}

/**
 * The A4 sheet of "Sklepik": the instruction, then one row per pair with the good and its price tag on the left, a pile
 * of money on the right and a dot on the inner side of each. Without colors a good is its black shadow.
 */
export function ShopSheet({
  card,
  cardKey,
  characterId,
  characterSrc,
  colors,
}: {
  card: ShopCard;
  cardKey: string;
  characterId: string;
  characterSrc: string | null;
  colors: boolean;
}) {
  const language = useLanguage();
  const sheet = SHOP_SHEET;
  const plain = layoutPlainInstruction(shopPlainInstruction(language));
  const layout = layoutShopSheet(card, instructionBoxHeight(characterSrc !== null, plain.height));

  return (
    <svg
      viewBox={`0 0 ${layout.page.width} ${layout.page.height}`}
      className={cn(
        "aspect-[210/297] h-auto w-full ring-1 ring-[var(--foreground)] print:block print:h-[297mm] print:max-h-[297mm] print:w-[210mm] print:overflow-hidden print:ring-0",
      )}
      style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
      role="img"
      aria-label={cardTitle(language, "sklepik")}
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
        const item = card.goods[index];
        const picture = shopDrawingById(item.pictureId);
        const pile = card.pileOrder[index];
        return (
          <g key={index} data-row={index}>
            {picture !== undefined ? <PictureInField picture={picture} field={row.picture} shadow={!colors} /> : null}
            <path
              d={tagPath(row)}
              fill="var(--card)"
              stroke="var(--foreground)"
              strokeWidth={sheet.tagStroke}
              strokeLinejoin="round"
            />
            <circle
              cx={row.tagHole.cx}
              cy={row.tagHole.cy}
              r={sheet.tagHoleRadius}
              fill="var(--card)"
              stroke="var(--foreground)"
              strokeWidth={sheet.tagStroke}
            />
            <text
              data-price={item.price}
              x={row.price.x}
              y={row.price.y}
              fill="var(--foreground)"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
              fontSize={sheet.priceFontSize}
              fontWeight={600}
              textAnchor="middle"
            >
              {writeMoneyValues(language, card.currency, [item.price])}
            </text>
            <circle cx={row.dotLeft.cx} cy={row.dotLeft.cy} r={layout.dotRadius} fill="var(--foreground)" data-dot />
            <circle cx={row.dotRight.cx} cy={row.dotRight.cy} r={layout.dotRadius} fill="var(--foreground)" data-dot />
            <g data-pile-of={pile} transform={`translate(${row.frame.x} ${row.frame.y}) scale(${layout.pieceScale})`}>
              <MoneyPile
                values={card.piles[pile]}
                area={shopPileArea(row.frame, layout.pieceScale)}
                colors={colors}
                currency={card.currency}
              />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

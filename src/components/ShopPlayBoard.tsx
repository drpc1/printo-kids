import { useMemo, useState, type MouseEvent } from "react";
import { MoneyPile } from "@/components/MoneyPile";
import { PictureInField } from "@/components/ShadowPicture";
import { useElementSize } from "@/hooks/useElementSize";
import { useLanguage } from "@/hooks/useLanguage";
import type { LanguageId } from "@/i18n/languages";
import { t } from "@/i18n/t";
import { nearestLinkedFrom, type LineHitPoint } from "@/lib/connect-play/line-hit";
import { writeMoneyValues } from "@/lib/money/write-values";
import { answerOf, shopCardKey, type ShopCard } from "@/lib/shop/card";
import { shopPileArea } from "@/lib/shop/layout";
import { shopLevelById } from "@/lib/shop/levels";
import { shopDrawingById } from "@/lib/shop/pictures";
import { linkedGood, type ShopDot, type ShopPlayState, type ShopSide } from "@/lib/shop/play";
import { coinsTooSmall, shopPlayBoard, type ShopPlayBoardLayout } from "@/lib/shop/play-board";
import { cn } from "@/lib/utils";

/** The pointed end of the price tag. */
const TAG_POINT = 9;
const TAG_STROKE = 1.6;
const PRICE_FONT_SIZE = 16.5;
/** The baseline of the price, below the centre of the tag. */
const PRICE_BASELINE = 5.8;
/** How far the tap field of a half row reaches past its dot towards the middle. */
const HIT_PAST_DOT = 18;

/** A tap on the board as a point in board units, whatever the size the board is scaled to. */
function boardPoint(event: MouseEvent<SVGElement>): LineHitPoint | null {
  const matrix = event.currentTarget.ownerSVGElement?.getScreenCTM();
  if (matrix === null || matrix === undefined) {
    return null;
  }
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  return { x: point.x, y: point.y };
}

/** The tap field of a half row: the good or the pile with its dot, the whole row high. */
function halfRow(
  layout: ShopPlayBoardLayout,
  side: ShopSide,
  row: number,
): { x: number; y: number; width: number; height: number } {
  const x = side === "good" ? -layout.margin : layout.toX - HIT_PAST_DOT;
  const width = side === "good" ? layout.fromX + HIT_PAST_DOT + layout.margin : layout.width + layout.margin - x;
  return { x, y: row * layout.rowHeight, width, height: layout.rowHeight };
}

/** Whether the coins on the board are now too small to read without a big digit. Follows the size of the board. */
function useBigValues(board: SVGSVGElement | null, card: ShopCard, wide: boolean): boolean {
  const size = useElementSize(board);
  return size !== null && coinsTooSmall(shopPlayBoard(shopLevelById(card.levelId), wide), size);
}

/**
 * The goods with their price tags and the piles, in the card's order. The goods are always in color; the money follows
 * "Kolory", with a big digit on each piece when the coins are small on the screen. Drawn once per card, so a tap never
 * redraws an image.
 */
function BoardGoods({
  card,
  colors,
  bigValues,
  language,
  layout,
}: {
  card: ShopCard;
  colors: boolean;
  bigValues: boolean;
  language: LanguageId;
  layout: ShopPlayBoardLayout;
}) {
  const { picture, tag, frame } = layout;
  return (
    <g>
      {card.goods.map((item, row) => {
        const cy = (row + 0.5) * layout.rowHeight;
        const drawing = shopDrawingById(item.pictureId);
        const tagY = cy + tag.dy;
        const pile = card.pileOrder[row];
        return (
          <g key={row}>
            {drawing !== undefined ? (
              <PictureInField
                picture={drawing}
                field={{ x: picture.x, y: cy + picture.dy - picture.size / 2, size: picture.size }}
                shadow={false}
              />
            ) : null}
            <path
              data-tag=""
              d={`M ${tag.x} ${tagY} L ${tag.x + TAG_POINT} ${tagY - tag.height / 2} H ${tag.x + tag.width} V ${tagY + tag.height / 2} H ${tag.x + TAG_POINT} Z`}
              fill="var(--card)"
              stroke="var(--foreground)"
              strokeWidth={TAG_STROKE}
              strokeLinejoin="round"
            />
            <text
              data-price={item.price}
              x={tag.x + (tag.width + TAG_POINT) / 2}
              y={tagY + PRICE_BASELINE}
              fill="var(--foreground)"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
              fontSize={PRICE_FONT_SIZE}
              fontWeight={700}
              textAnchor="middle"
            >
              {writeMoneyValues(language, card.currency, [item.price])}
            </text>
            <g
              data-pile-of={pile}
              transform={`translate(${frame.x} ${cy - frame.height / 2}) scale(${layout.pieceScale})`}
            >
              <MoneyPile
                values={card.piles[pile]}
                area={shopPileArea({ ...frame, x: 0, y: 0 }, layout.pieceScale)}
                colors={colors}
                currency={card.currency}
                bigValues={bigValues}
              />
            </g>
          </g>
        );
      })}
    </g>
  );
}

/**
 * The board of the game view (PRD US-62): the card's goods and piles, a dot on the inner side of each, the lines the
 * child drew between dots, and a tap field on every half row. Each half row is a button for assistive technology and
 * carries data attributes for the end-to-end tests (`data-answer` is the row of the good's pile, which the view never
 * shows). The board is one SVG that scales to the space the game view gives it.
 */
export function ShopPlayBoard({
  card,
  colors,
  wide,
  state,
  onTap,
}: {
  card: ShopCard;
  colors: boolean;
  /** A `play-wide` screen: the price tags stand beside the goods. */
  wide: boolean;
  state: ShopPlayState;
  onTap: (dot: ShopDot) => void;
}) {
  const language = useLanguage();
  const layout = shopPlayBoard(shopLevelById(card.levelId), wide);
  const [board, setBoard] = useState<SVGSVGElement | null>(null);
  const bigValues = useBigValues(board, card, wide);
  const answer = answerOf(card);
  const wrong = new Set(state.wrong);
  const goods = useMemo(
    () => (
      <BoardGoods
        card={card}
        colors={colors}
        bigValues={bigValues}
        language={language}
        layout={shopPlayBoard(shopLevelById(card.levelId), wide)}
      />
    ),
    [card, colors, bigValues, language, wide],
  );
  const rows = card.goods.map((_, row) => row);
  const sides: readonly ShopSide[] = ["good", "pile"];
  const rowCenter = (row: number): number => (row + 0.5) * layout.rowHeight;
  const dotX = (side: ShopSide): number => (side === "good" ? layout.fromX : layout.toX);

  /**
   * With the eraser picked, a tap that is not on a dot with a line takes off the line nearest to it (within
   * `lineHitRadius`), so a line goes wherever it is touched. A dot with a line still takes its own line off.
   */
  function eraseNearest(event: MouseEvent<SVGElement>): void {
    const point = boardPoint(event);
    const good =
      point === null
        ? null
        : nearestLinkedFrom(state.links, point, {
            fromX: layout.fromX,
            toX: layout.toX,
            rowCenter,
            radius: layout.lineHitRadius,
          });
    if (good !== null) {
      onTap({ side: "good", row: good });
    }
  }

  return (
    <svg
      ref={setBoard}
      viewBox={`${-layout.margin} ${-layout.margin} ${layout.width + 2 * layout.margin} ${layout.height + 2 * layout.margin}`}
      role="group"
      aria-label={t(language, "play.card")}
      data-card-key={shopCardKey(card)}
      className={cn("absolute inset-0 size-full overflow-visible")}
    >
      {goods}
      {state.links.map((pile, good) =>
        pile === null ? null : (
          <line
            key={good}
            data-line={good}
            data-wrong={wrong.has(good) || undefined}
            x1={layout.fromX}
            y1={rowCenter(good)}
            x2={layout.toX}
            y2={rowCenter(pile)}
            stroke={wrong.has(good) ? "var(--destructive)" : "var(--primary)"}
            strokeWidth={layout.lineWidth}
            strokeLinecap="round"
            pointerEvents="none"
          />
        ),
      )}
      {sides.map((side) =>
        rows.map((row) => {
          const selected = state.selected?.side === side && state.selected.row === row;
          const lined = linkedGood(state, { side, row }) !== null;
          const cy = rowCenter(row);
          return (
            <g key={`${side}-${row}`} pointerEvents="none">
              {selected ? (
                <g data-selected="" className={cn("animate-[play-fade-in_0.15s_ease-out] motion-reduce:animate-none")}>
                  <rect
                    x={side === "good" ? 0 : layout.frame.x - 1}
                    y={cy - layout.rowHeight / 2 + 1.5}
                    width={side === "good" ? layout.fromX - 10 : layout.frame.width + 2}
                    height={layout.rowHeight - 3}
                    rx={9}
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth={3}
                  />
                  <circle cx={dotX(side)} cy={cy} r={12} fill="none" stroke="var(--primary)" strokeWidth={3.5} />
                </g>
              ) : null}
              <circle
                data-dot-mark={`${side}-${row}`}
                cx={dotX(side)}
                cy={cy}
                r={layout.dotRadius}
                fill={lined || selected ? "var(--primary)" : "var(--foreground)"}
              />
            </g>
          );
        }),
      )}
      {state.cursor !== null ? (
        <rect
          data-cursor=""
          {...halfRow(layout, state.cursor.side, state.cursor.row)}
          rx={9}
          fill="none"
          stroke="var(--ring)"
          strokeWidth={2.5}
          strokeDasharray="8 5"
          pointerEvents="none"
        />
      ) : null}
      {state.eraser ? (
        <rect
          data-line-hit=""
          x={-layout.margin}
          y={0}
          width={layout.width + 2 * layout.margin}
          height={layout.height}
          fill="transparent"
          onClick={eraseNearest}
        />
      ) : null}
      {sides.map((side) =>
        rows.map((row) => {
          const selected = state.selected?.side === side && state.selected.row === row;
          return (
            <g
              key={`${side}-${row}`}
              role="button"
              aria-label={t(language, side === "good" ? "play.good" : "play.pile", { number: row + 1 })}
              aria-pressed={selected}
              data-dot={`${side}-${row}`}
              data-link={side === "good" ? (state.links[row] ?? undefined) : undefined}
              data-answer={side === "good" ? answer[row] : undefined}
              onClick={(event) => {
                if (state.eraser && linkedGood(state, { side, row }) === null) {
                  eraseNearest(event);
                  return;
                }
                onTap({ side, row });
              }}
              className={cn("cursor-pointer")}
            >
              <rect {...halfRow(layout, side, row)} fill="transparent" />
            </g>
          );
        }),
      )}
    </svg>
  );
}

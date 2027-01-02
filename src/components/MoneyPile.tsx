import { BIG_VALUE, bigValueField } from "@/lib/money/big-values";
import { moneyImage } from "@/lib/money/colors";
import { moneyCurrencyById, type MoneyCurrencyId } from "@/lib/money/currencies";
import { layoutPile, type MoneyPileArea, type PilePiece } from "@/lib/money/layout";
import { MONEY_SHEET } from "@/lib/money/sheet";

/** A point on the rim of a coin, `angle` degrees from its right end. */
function rimPoint(cx: number, cy: number, radius: number, angle: number): string {
  const turn = (angle * Math.PI) / 180;
  return `${cx + radius * Math.cos(turn)} ${cy + radius * Math.sin(turn)}`;
}

/** The value as a big digit on a plain field over the picture, for a piece too small to read its own digit. */
function BigValue({ piece, x, y, currency }: { piece: PilePiece; x: number; y: number; currency: MoneyCurrencyId }) {
  const field = bigValueField(piece.value, currency);
  const cx = x + piece.width / 2;
  const cy = y + piece.height / 2;
  const size = field.kind === "coin" ? BIG_VALUE.coinFontSize : BIG_VALUE.noteFontSize;
  const rim = BIG_VALUE.rimRadius * piece.width;
  const windowWidth = BIG_VALUE.noteWindowWidth * piece.width;
  return (
    <g data-big-value={piece.value}>
      {field.kind === "coin" ? (
        <>
          {field.rim !== undefined ? (
            <path
              d={`M ${rimPoint(cx, cy, rim, -BIG_VALUE.rimAngle)} A ${rim} ${rim} 0 0 1 ${rimPoint(cx, cy, rim, BIG_VALUE.rimAngle)}`}
              fill="none"
              stroke={field.rim.color}
              strokeWidth={BIG_VALUE.rimWidth * piece.width}
            />
          ) : null}
          <circle cx={cx} cy={cy} r={field.radius * piece.width} fill={field.color} />
        </>
      ) : (
        <rect
          x={cx - windowWidth / 2}
          y={y + BIG_VALUE.noteWindowInset}
          width={windowWidth}
          height={piece.height - 2 * BIG_VALUE.noteWindowInset}
          rx={BIG_VALUE.noteWindowCorner}
          fill={field.color}
        />
      )}
      <text
        x={cx}
        y={cy + BIG_VALUE.baseline * size}
        fill="var(--foreground)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize={size}
        fontWeight={BIG_VALUE.fontWeight}
        textAnchor="middle"
        {...(piece.value >= 10 ? { textLength: BIG_VALUE.noteValueWidth, lengthAdjust: "spacingAndGlyphs" } : {})}
      >
        {piece.value}
      </text>
    </g>
  );
}

/**
 * One pile of coins and notes in a frame, in sheet units (mm). The printed card and the game view draw the same pile.
 * Colors draw the pieces as pictures, otherwise as the black drawing. `bigValues` puts a big digit on every picture.
 */
export function MoneyPile({
  values,
  area,
  colors,
  currency,
  bigValues = false,
}: {
  values: readonly number[];
  area: MoneyPileArea;
  colors: boolean;
  currency: MoneyCurrencyId;
  /** With colors on: a big digit on each picture, for pieces too small to read on a screen. */
  bigValues?: boolean;
}) {
  const laid = layoutPile(values, area.innerWidth, currency);
  // The black drawing shows the sign of the euro, the dollar and the pound (złoty pieces carry none, as before).
  const symbol = currency === "pln" ? null : moneyCurrencyById(currency).symbol;
  const lift = symbol === null ? 0 : MONEY_SHEET.coinValueLift;
  const left = area.x + MONEY_SHEET.pilePadding;
  const top = area.y + MONEY_SHEET.pilePadding + (area.innerHeight - laid.height) / 2;

  return (
    <g data-pile>
      <rect
        x={area.x}
        y={area.y}
        width={area.width}
        height={area.height}
        rx={MONEY_SHEET.pileFrameRadius}
        fill="none"
        stroke="var(--foreground)"
        strokeWidth={MONEY_SHEET.pileFrameStroke}
      />
      {laid.pieces.map((piece, index) => {
        const x = left + piece.x;
        const y = top + piece.y;
        const image = moneyImage(piece.value, currency, colors);
        if (image !== null) {
          // The picture carries the value; it is scaled to the piece box, so every coin has one diameter.
          return (
            <g key={index}>
              <image
                data-money-image
                href={image}
                x={x}
                y={y}
                width={piece.width}
                height={piece.height}
                preserveAspectRatio="xMidYMid meet"
              />
              {bigValues ? (
                <BigValue piece={piece} x={x} y={y} currency={currency} />
              ) : currency === "usd" ? (
                // The dollar pictures carry the value in small corner digits that vanish in print, so a badge repeats it.
                <g data-value-badge>
                  <rect
                    x={x + piece.width / 2 - 5.5}
                    y={y + piece.height / 2 - 3.4}
                    width={11}
                    height={6.8}
                    rx={1.6}
                    fill="var(--card)"
                    stroke="var(--foreground)"
                    strokeWidth={MONEY_SHEET.noteStroke}
                  />
                  <text
                    x={x + piece.width / 2}
                    y={y + piece.height / 2}
                    fill="var(--foreground)"
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                    fontSize={5.2}
                    fontWeight={MONEY_SHEET.fontWeight}
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {piece.value}
                  </text>
                </g>
              ) : null}
            </g>
          );
        }
        return piece.kind === "coin" ? (
          <g key={index}>
            <circle
              cx={x + piece.width / 2}
              cy={y + piece.height / 2}
              r={piece.width / 2 - MONEY_SHEET.coinStroke / 2}
              fill="var(--card)"
              stroke="var(--foreground)"
              strokeWidth={MONEY_SHEET.coinStroke}
            />
            <text
              x={x + piece.width / 2}
              y={y + piece.height / 2 - lift}
              fill="var(--foreground)"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
              fontSize={MONEY_SHEET.coinFontSize}
              fontWeight={MONEY_SHEET.fontWeight}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {piece.value}
            </text>
            {symbol !== null ? (
              <text
                data-currency-symbol
                x={x + piece.width / 2}
                y={y + piece.height - MONEY_SHEET.coinStroke - 1.8}
                fill="var(--foreground)"
                fontFamily="ui-sans-serif, system-ui, sans-serif"
                fontSize={MONEY_SHEET.currencySymbolFontSize}
                fontWeight={MONEY_SHEET.fontWeight}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {symbol}
              </text>
            ) : null}
          </g>
        ) : (
          <g key={index}>
            <rect
              x={x}
              y={y}
              width={piece.width}
              height={piece.height}
              rx={1}
              fill="var(--card)"
              stroke="var(--foreground)"
              strokeWidth={MONEY_SHEET.noteStroke}
            />
            <rect
              x={x + MONEY_SHEET.noteInnerInset}
              y={y + MONEY_SHEET.noteInnerInset}
              width={piece.width - 2 * MONEY_SHEET.noteInnerInset}
              height={piece.height - 2 * MONEY_SHEET.noteInnerInset}
              rx={0.6}
              fill="none"
              stroke="var(--foreground)"
              strokeWidth={MONEY_SHEET.noteInnerStroke}
            />
            <text
              x={x + piece.width / 2}
              y={y + piece.height / 2}
              fill="var(--foreground)"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
              fontSize={MONEY_SHEET.noteFontSize}
              fontWeight={MONEY_SHEET.fontWeight}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {piece.value}
            </text>
            {symbol !== null ? (
              <text
                data-currency-symbol
                x={x + piece.width - MONEY_SHEET.noteInnerInset - 1}
                y={y + MONEY_SHEET.noteInnerInset + 1.4}
                fill="var(--foreground)"
                fontFamily="ui-sans-serif, system-ui, sans-serif"
                fontSize={MONEY_SHEET.currencySymbolFontSize}
                fontWeight={MONEY_SHEET.fontWeight}
                textAnchor="end"
                dominantBaseline="central"
              >
                {symbol}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

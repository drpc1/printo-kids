import { moneyImage } from "@/lib/money/colors";
import { moneyCurrencyById, type MoneyCurrencyId } from "@/lib/money/currencies";
import { layoutPile, type MoneyPileArea } from "@/lib/money/layout";
import { MONEY_SHEET } from "@/lib/money/sheet";

/**
 * One pile of coins and notes in a frame, in sheet units (mm). The printed card and the game view draw the same pile.
 * Colors draw the pieces as pictures, otherwise as the black drawing.
 */
export function MoneyPile({
  values,
  area,
  colors,
  currency,
}: {
  values: readonly number[];
  area: MoneyPileArea;
  colors: boolean;
  currency: MoneyCurrencyId;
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
              {currency === "usd" ? (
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

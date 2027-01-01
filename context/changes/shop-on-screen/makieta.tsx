// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
/* eslint-disable */
// Makieta „Sklepiku” na ekranie. Nie jest kodem produktu. Karty, zasady kreski, rysunki i pieniądze są prawdziwe
// (z `src/`), a widok gry naśladuje `PlayShell`. Buduje ją `makieta.mts` do `makieta.html`.
import { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { MoneyPile } from "@/components/MoneyPile";
import { PictureInField } from "@/components/ShadowPicture";
import { createConnectPlay } from "@/lib/connect-play/play";
import { nearestLinkedFrom } from "@/lib/connect-play/line-hit";
import { seeded } from "@/lib/count/test-random";
import { characterSheetSrc } from "@/lib/sheet/character";
import { moneyCurrencyById } from "@/lib/money/currencies";
import { answerOf } from "@/lib/shop/card";
import { generateShopCard } from "@/lib/shop/generate";
import { shopLevelById } from "@/lib/shop/levels";
import { shopDrawingById } from "@/lib/shop/pictures";

const rules = createConnectPlay({ from: "good", to: "pile" });
const PUBLIC = "../../../public";
const DEVICES = {
  "telefon-pion": { label: "Telefon w pionie (360 × 640)", width: 360, height: 640 },
  "telefon-poziom": { label: "Telefon w poziomie (640 × 360)", width: 640, height: 360 },
  "telefon-dlugi-poziom": { label: "Telefon w poziomie (780 × 360)", width: 780, height: 360 },
  "tablet-pion": { label: "Tablet w pionie (768 × 1024)", width: 768, height: 1024 },
};

/** Jednostka planszy to ok. 1 px na telefonie 360 px. Szerokość ta sama, wysokość rzędu zależy od liczby par. */
/** W poziomie ekran ma zapas szerokości, więc metka stoi obok towaru, a plansza jest szersza. */
const WIDTHS = { pod: 342, obok: 440 };
const MARGIN = 3;
const DOT_RADIUS = 6;
/** Wnętrze ramki w jednostkach kupki: na Poziomie 1 dwie–trzy monety w rzędzie, wyżej trzy banknoty. */
const boardOf = (levelId, variant) => {
  const WIDTH = WIDTHS[variant];
  const four = levelId === "poziom1" || levelId === "poziom2";
  const inner = levelId === "poziom1" ? 38 : 58;
  const pileHeight = 23.5 + 6;
  const row = four ? 96 : 78;
  const scale = Math.min(160 / (inner + 6), (row - 6) / pileHeight);
  const frame = { width: (inner + 6) * scale, height: pileHeight * scale };
  const picture = variant === "obok" ? Math.min(72, row - 8) : row - 6 - 26;
  const tag =
    variant === "obok"
      ? { x: picture + 4, width: 58, height: 28, dy: 0 }
      : { x: picture / 2 - 28 + 4, width: 56, height: 25, dy: (row - 6) / 2 - 12.5 };
  const left = variant === "obok" ? tag.x + tag.width : Math.max(picture, tag.x + tag.width);
  return {
    row,
    scale,
    frame,
    tag,
    picture: { x: variant === "obok" ? 0 : 4, size: picture, dy: variant === "obok" ? 0 : -13 },
    fromX: left + 12,
    toX: WIDTH - frame.width - 12,
    frameX: WIDTH - frame.width,
  };
};

function Board({ card, state, onTap, variant, colorGoods, colorMoney }) {
  const b = boardOf(card.levelId, variant);
  const WIDTH = WIDTHS[variant];
  const height = card.goods.length * b.row;
  const cy = (row) => (row + 0.5) * b.row;
  const wrong = new Set(state.wrong);
  const symbol = moneyCurrencyById(card.currency).symbol;
  const erase = (event) => {
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      event.currentTarget.ownerSVGElement.getScreenCTM().inverse(),
    );
    const row = nearestLinkedFrom(state.links, p, { fromX: b.fromX, toX: b.toX, rowCenter: cy, radius: 22 });
    if (row !== null) onTap({ side: "good", row });
  };
  const half = (side, row) =>
    side === "good"
      ? { x: -MARGIN, y: row * b.row, width: b.fromX + 18 + MARGIN, height: b.row }
      : { x: b.toX - 18, y: row * b.row, width: WIDTH + MARGIN - b.toX + 18, height: b.row };
  const t = b.tag;
  return (
    <svg className="board" viewBox={`${-MARGIN} ${-MARGIN} ${WIDTH + 2 * MARGIN} ${height + 2 * MARGIN}`}>
      {card.goods.map((good, row) => {
        const y = cy(row) + t.dy;
        const tip = t.x + 9;
        return (
          <g key={row}>
            <PictureInField
              picture={shopDrawingById(good.pictureId)}
              field={{ x: b.picture.x, y: cy(row) + b.picture.dy - b.picture.size / 2, size: b.picture.size }}
              shadow={!colorGoods}
            />
            <path
              d={`M ${t.x} ${y} L ${tip} ${y - t.height / 2} H ${t.x + t.width} V ${y + t.height / 2} H ${tip} Z`}
              fill="var(--card)"
              stroke="var(--foreground)"
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
            <text
              x={t.x + t.width / 2 + 3}
              y={y + 5.8}
              textAnchor="middle"
              fontSize={16.5}
              fontWeight={700}
              fill="var(--foreground)"
            >
              {good.price} {symbol}
            </text>
            <g transform={`translate(${b.frameX} ${cy(row) - b.frame.height / 2}) scale(${b.scale})`}>
              <MoneyPile
                values={card.piles[card.pileOrder[row]]}
                area={{
                  x: 0,
                  y: 0,
                  width: b.frame.width / b.scale,
                  height: b.frame.height / b.scale,
                  innerWidth: b.frame.width / b.scale - 6,
                  innerHeight: b.frame.height / b.scale - 6,
                }}
                colors={colorMoney}
                currency={card.currency}
              />
            </g>
          </g>
        );
      })}
      {state.links.map((to, from) =>
        to === null ? null : (
          <line
            key={from}
            x1={b.fromX}
            y1={cy(from)}
            x2={b.toX}
            y2={cy(to)}
            stroke={wrong.has(from) ? "var(--destructive)" : "var(--primary)"}
            strokeWidth={7}
            strokeLinecap="round"
          />
        ),
      )}
      {["good", "pile"].map((side) =>
        card.goods.map((_, row) => {
          const x = side === "good" ? b.fromX : b.toX;
          const selected = state.selected?.side === side && state.selected.row === row;
          const lined = rules.linkedFrom(state, { side, row }) !== null;
          return (
            <g key={`${side}${row}`}>
              {selected ? (
                <>
                  <rect
                    x={side === "good" ? 0 : b.frameX - 1}
                    y={cy(row) - b.row / 2 + 1.5}
                    width={side === "good" ? b.fromX - 10 : b.frame.width + 2}
                    height={b.row - 3}
                    rx={9}
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth={3}
                  />
                  <circle cx={x} cy={cy(row)} r={12} fill="none" stroke="var(--primary)" strokeWidth={3.5} />
                </>
              ) : null}
              <circle
                cx={x}
                cy={cy(row)}
                r={DOT_RADIUS}
                fill={lined || selected ? "var(--primary)" : "var(--foreground)"}
              />
            </g>
          );
        }),
      )}
      {state.eraser ? (
        <rect x={-MARGIN} y={0} width={WIDTH + 6} height={height} fill="transparent" onClick={erase} />
      ) : null}
      {["good", "pile"].map((side) =>
        card.goods.map((_, row) => (
          <rect
            key={`${side}${row}`}
            data-dot={`${side}-${row}`}
            {...half(side, row)}
            fill="transparent"
            style={{ cursor: "pointer" }}
            onClick={(event) =>
              state.eraser && rules.linkedFrom(state, { side, row }) === null ? erase(event) : onTap({ side, row })
            }
          />
        )),
      )}
    </svg>
  );
}

function Game({ levelId, currency, variant, colorGoods, colorMoney, device, start }) {
  const [seed, setSeed] = useState(3);
  const card = useMemo(
    () => generateShopCard(seeded(seed), null, shopLevelById(levelId), currency),
    [seed, levelId, currency],
  );
  const answer = answerOf(card);
  const [state, setState] = useState(() => {
    // `stan` w adresie ustawia ekran do zrzutu: zaznaczenie, złe kreski, pochwała.
    let s = rules.start(card.goods.length);
    const link = (from, to) =>
      (s = rules.tapDot(rules.tapDot(s, { side: "good", row: from }), { side: "pile", row: to }));
    if (start === "zaznaczenie") {
      link(0, answer[0]);
      s = rules.tapDot(s, { side: "good", row: 2 });
    }
    if (start === "blad" || start === "pochwala") {
      const to = [...answer];
      if (start === "blad") [to[1], to[2]] = [to[2], to[1]];
      to.forEach((row, from) => link(from, row));
      s = rules.checkPlay(s, answer);
    }
    return s;
  });
  const b = boardOf(levelId, variant);
  const aspect = (WIDTHS[variant] + 2 * MARGIN) / (card.goods.length * b.row + 2 * MARGIN);
  const next = () => {
    setSeed(seed + 1);
    setState(rules.start(card.goods.length));
  };
  return (
    <div
      className={`view ${device.width > device.height ? "wide" : ""}`}
      style={{ width: device.width, height: device.height }}
    >
      <div className="corner">
        <button className="small" aria-label="Wyjdź">
          ←
        </button>
        <button className="small" aria-label="Przeczytaj polecenie">
          🔊
        </button>
      </div>
      <div className="place" style={device.width > device.height ? { aspectRatio: aspect } : {}}>
        <Board
          {...{ card, state, variant, colorGoods, colorMoney }}
          onTap={(dot) => setState((s) => rules.tapDot(s, dot))}
        />
        {state.solved ? (
          <div className="praise">
            ⭐<img src={`${PUBLIC}${characterSheetSrc("kot")}`} alt="" />⭐
          </div>
        ) : null}
      </div>
      <div className="controls">
        <button
          className={`tool ${state.eraser ? "on" : ""}`}
          aria-label="Gumka"
          disabled={!rules.canErase(state) && !state.eraser}
          onClick={() => setState(rules.tapEraser)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21M5.082 11.09l8.828 8.828" />
          </svg>
        </button>
        <button
          className="check"
          aria-label={state.solved ? "Nowa karta" : "Sprawdź"}
          disabled={!state.solved && !rules.canCheck(state)}
          onClick={() => (state.solved ? next() : setState((s) => rules.checkPlay(s, answer)))}
        >
          {state.solved ? "→" : "✓"}
        </button>
      </div>
    </div>
  );
}

function Choice({ label, value, options, onChange }) {
  return (
    <label>
      {label}{" "}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(options).map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

function App() {
  const params = new URLSearchParams(location.search);
  const [s, setS] = useState({
    poziom: params.get("poziom") ?? "poziom1",
    waluta: params.get("waluta") ?? "pln",
    wyglad: params.get("wyglad") ?? "mieszany",
    ekran: params.get("ekran") ?? "telefon-pion",
  });
  const set = (key) => (value) => setS({ ...s, [key]: value });
  return (
    <>
      {params.has("zrzut") ? null : (
        <header>
          <Choice
            label="Poziom"
            value={s.poziom}
            onChange={set("poziom")}
            options={{ poziom1: "1", poziom2: "2", poziom3: "3", poziom4: "4" }}
          />
          <Choice
            label="Waluta"
            value={s.waluta}
            onChange={set("waluta")}
            options={{ pln: "złote", eur: "euro", usd: "dolary", gbp: "funty" }}
          />
          <Choice
            label="Wygląd"
            value={s.wyglad}
            onChange={set("wyglad")}
            options={{
              kolor: "kolorowy",
              cien: "jak druk bez kolorów",
              mieszany: "kolorowe towary, czarne pieniądze (wybrany)",
            }}
          />
          <Choice
            label="Ekran"
            value={s.ekran}
            onChange={set("ekran")}
            options={Object.fromEntries(Object.entries(DEVICES).map(([id, d]) => [id, d.label]))}
          />
        </header>
      )}
      <Game
        key={JSON.stringify(s)}
        levelId={s.poziom}
        currency={s.waluta}
        variant={DEVICES[s.ekran].width > DEVICES[s.ekran].height ? "obok" : "pod"}
        colorGoods={s.wyglad !== "cien"}
        colorMoney={s.wyglad === "kolor"}
        device={DEVICES[s.ekran]}
        start={params.get("stan")}
      />
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);

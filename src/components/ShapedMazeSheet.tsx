import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { cardTitle } from "@/lib/cards";
import type { GridPoint, SideLine } from "@/lib/maze/cell-grid";
import { levelById } from "@/lib/maze/levels";
import type { ShapedMaze } from "@/lib/maze/shaped";
import { faceCells, layoutShapedSheet, wallLines, type ShapedLabel } from "@/lib/maze/shaped-layout";
import { characterSheetSrc, OWN_IMAGE_ID, type SheetCharacterId } from "@/lib/sheet/character";
import { cn } from "@/lib/utils";

/** The sheet of a maze in a shape other than the squares: walls as lines and arcs, over the light shades of the cubes. */
export function ShapedMazeSheet({
  maze,
  characterId,
  ownImageHref,
}: {
  maze: Readonly<ShapedMaze>;
  characterId: SheetCharacterId;
  ownImageHref: string | null;
}) {
  const language = useLanguage();
  const characterSrc = characterId === OWN_IMAGE_ID ? ownImageHref : characterSheetSrc(characterId);
  const sheet = layoutShapedSheet({
    card: maze,
    characterSelected: levelById(maze.level).showCharacter && characterSrc !== null,
    startText: t(language, "sheet.label.start"),
    finishText: t(language, "sheet.label.finish"),
  });
  const { mark, start, meta } = sheet;

  return (
    <svg
      viewBox={`0 0 ${sheet.page.width} ${sheet.page.height}`}
      className={cn(
        "aspect-[210/297] h-auto w-full ring-1 ring-[var(--foreground)] print:block print:h-[297mm] print:max-h-[297mm] print:w-[210mm] print:overflow-hidden print:ring-0",
      )}
      style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
      role="img"
      aria-label={cardTitle(language, "labirynt")}
    >
      <rect width={sheet.page.width} height={sheet.page.height} fill="var(--card)" />
      {/* One path for each face: separate cells would leave hairlines between them. */}
      <path d={faceCells(maze, sheet, "left").map(cellPath).join("")} fill="var(--maze-cube-left)" />
      <path d={faceCells(maze, sheet, "right").map(cellPath).join("")} fill="var(--maze-cube-right)" />
      {mark !== null && characterSrc !== null ? (
        <image
          href={characterSrc}
          x={mark.x}
          y={mark.y}
          width={mark.width}
          height={mark.height}
          preserveAspectRatio="xMidYMid meet"
        />
      ) : null}
      {start !== null ? <Caption label={start} /> : null}
      <Caption label={meta} />
      <path
        d={wallLines(maze, sheet).map(wallPath).join("")}
        fill="none"
        stroke="var(--foreground)"
        strokeLinecap="round"
        strokeWidth={sheet.wallWidth}
      />
    </svg>
  );
}

function Caption({ label }: { label: ShapedLabel }) {
  return (
    <text
      x={label.x}
      y={label.y}
      fill="var(--foreground)"
      fontFamily="ui-sans-serif, system-ui, sans-serif"
      fontSize={label.size}
      textAnchor={label.textAnchor}
      dominantBaseline="middle"
    >
      {label.text}
    </text>
  );
}

function at({ x, y }: GridPoint): string {
  return `${x.toFixed(3)} ${y.toFixed(3)}`;
}

function wallPath(line: SideLine): string {
  const to = line.kind === "arc" ? `A${line.radius.toFixed(3)} ${line.radius.toFixed(3)} 0 0 1 ` : "L";
  return `M${at(line.from)}${to}${at(line.to)}`;
}

function cellPath(corners: readonly GridPoint[]): string {
  return `M${corners.map(at).join("L")}Z`;
}

import { PictureInField } from "@/components/ShadowPicture";
import { cardDrawingById } from "@/lib/drawings/catalog";
import { sheetPicture } from "@/lib/drawings/gray";
import type { PictureField } from "@/lib/shadows/layout";

/** One drawing of the "Policz" card in its field: in color with colors on, as its gray copy without. */
export function CountDrawing({
  pictureId,
  field,
  colors,
}: {
  pictureId: string;
  field: PictureField;
  colors: boolean;
}) {
  const picture = cardDrawingById(pictureId);
  if (picture === undefined) {
    return null;
  }
  return (
    <g data-drawing={pictureId}>
      <PictureInField picture={sheetPicture(picture, colors)} field={field} shadow={false} marked={false} />
    </g>
  );
}

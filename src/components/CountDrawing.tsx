import { PictureInField } from "@/components/ShadowPicture";
import { cardDrawingById } from "@/lib/drawings/catalog";
import type { PictureField } from "@/lib/shadows/layout";

/** One drawing of the "Policz" card in its field: in color with colors on, as its black shadow without. */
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
      <PictureInField picture={picture} field={field} shadow={!colors} marked={false} />
    </g>
  );
}

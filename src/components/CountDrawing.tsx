import { PictureInField } from "@/components/ShadowPicture";
import { shadowPictureById } from "@/lib/shadows/families";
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
  const picture = shadowPictureById(pictureId);
  if (picture === undefined) {
    return null;
  }
  return (
    <g data-drawing={pictureId}>
      <PictureInField picture={picture} field={field} shadow={!colors} marked={false} />
    </g>
  );
}

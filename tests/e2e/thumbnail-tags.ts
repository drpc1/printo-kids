// Provenance: english-version (phase 1; S-72, GitHub 700)
import type { Page } from "@playwright/test";

/**
 * What is wrong with the tags of the catalog thumbnails on the open page: every thumbnail has one column of tags in
 * its top right corner, the on-screen tag first (when the card has it), then the skill tags, each ending at the right
 * edge of the column and none covering another. An empty list means the layout holds.
 */
export function thumbnailTagProblems(page: Page): Promise<string[]> {
  return page.locator("[data-thumbnail-tags]").evaluateAll((columns) =>
    columns.flatMap((column) => {
      const title = column.closest("a")?.getAttribute("data-card-title") ?? "?";
      const tags = [...column.children];
      const problems: string[] = [];
      const onScreen = tags.findIndex((tag) => tag.hasAttribute("data-on-screen-tag"));
      if (onScreen > 0) problems.push(`${title}: the on-screen tag is not first`);
      const right = column.getBoundingClientRect().right;
      const thumbnail = column.parentElement?.getBoundingClientRect();
      if (thumbnail && thumbnail.right - right > 12) problems.push(`${title}: the tags are not in the right corner`);
      const boxes = tags.map((tag) => tag.getBoundingClientRect());
      boxes.forEach((box, index) => {
        if (Math.abs(box.right - right) > 1) problems.push(`${title}: tag ${index + 1} does not end at the right edge`);
        boxes.slice(index + 1).forEach((other, offset) => {
          if (box.right > other.left && box.left < other.right && box.bottom > other.top && box.top < other.bottom) {
            problems.push(`${title}: tags ${index + 1} and ${index + offset + 2} overlap`);
          }
        });
      });
      return problems;
    }),
  );
}

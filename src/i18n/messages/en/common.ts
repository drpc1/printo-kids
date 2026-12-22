import type { Translation } from "../../message.ts";
import type { common as source } from "../pl/common.ts";

export const common = {
  "footer.howItWorks": "How it works",
  "footer.feedback": "Share feedback",
  "footer.opensInNewTab": "(opens in a new tab)",
  // The Polish form until the English one is ready.
  "footer.feedbackUrl": "https://forms.gle/cgw7HiNhspN73CPV8",
  "nav.allCards": "All cards",
  "play.readInstruction": "Read the instruction",
  "language.switchLabel": "Language",
} satisfies Translation<typeof source>;

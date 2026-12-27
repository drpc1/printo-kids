import type { Translation } from "../../message.ts";
import type { common as source } from "../pl/common.ts";

export const common = {
  "footer.howItWorks": "So funktioniert es",
  "footer.feedback": "Feedback geben",
  "footer.opensInNewTab": "(öffnet sich in einem neuen Tab)",
  "footer.feedbackUrl": "https://forms.gle/eLTxsT5k3WyygF4n6",
  "nav.allCards": "Alle Arbeitsblätter",
  "language.switchLabel": "Sprache",
  "language.switchName": "{code} {name}, Sprache ändern",
} satisfies Translation<typeof source>;

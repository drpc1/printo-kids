import type { Translation } from "../../message.ts";
import type { common as source } from "../pl/common.ts";

export const common = {
  "footer.howItWorks": "So funktioniert es",
  "footer.feedback": "Feedback geben",
  "footer.opensInNewTab": "(öffnet sich in einem neuen Tab)",
  // The English form, until there is a German one (S-73, question 7 of the plan).
  "footer.feedbackUrl":
    "https://docs.google.com/forms/d/e/1FAIpQLSfifMp9IpuaUKvhFRsGE2_bLOi8MGqYvVZm7wf5YFKcKsITtg/viewform",
  "nav.allCards": "Alle Arbeitsblätter",
  "language.switchLabel": "Sprache",
  "language.switchName": "{code} {name}, Sprache ändern",
} satisfies Translation<typeof source>;

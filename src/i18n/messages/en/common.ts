import type { Translation } from "../../message.ts";
import type { common as source } from "../pl/common.ts";

export const common = {
  "footer.howItWorks": "How it works",
  "footer.feedback": "Share feedback",
  "footer.opensInNewTab": "(opens in a new tab)",
  "footer.feedbackUrl":
    "https://docs.google.com/forms/d/e/1FAIpQLSfifMp9IpuaUKvhFRsGE2_bLOi8MGqYvVZm7wf5YFKcKsITtg/viewform",
  "nav.allCards": "All cards",
  "language.switchLabel": "Language",
  "language.switchName": "{code} {name}, change language",
} satisfies Translation<typeof source>;

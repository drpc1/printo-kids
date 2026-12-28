import type { Translation } from "../../message.ts";
import type { common as source } from "../pl/common.ts";

export const common = {
  "footer.howItWorks": "Comment ça marche",
  "footer.feedback": "Donner votre avis",
  "footer.opensInNewTab": "(s’ouvre dans un nouvel onglet)",
  // The English form, until there is a French one (S-76, question 7 of the plan).
  "footer.feedbackUrl":
    "https://docs.google.com/forms/d/e/1FAIpQLSfifMp9IpuaUKvhFRsGE2_bLOi8MGqYvVZm7wf5YFKcKsITtg/viewform",
  "nav.allCards": "Toutes les fiches",
  "language.switchLabel": "Langue",
  "language.switchName": "{code} {name}, changer de langue",
} satisfies Translation<typeof source>;

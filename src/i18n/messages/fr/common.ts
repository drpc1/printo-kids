import type { Translation } from "../../message.ts";
import type { common as source } from "../pl/common.ts";

export const common = {
  "footer.howItWorks": "Comment ça marche",
  "footer.feedback": "Donner votre avis",
  "footer.opensInNewTab": "(s’ouvre dans un nouvel onglet)",
  "footer.feedbackUrl": "https://forms.gle/5cpkXMH8bJ8DwHeh7",
  "nav.allCards": "Toutes les fiches",
  "language.switchLabel": "Langue",
  "language.switchName": "{code} {name}, changer de langue",
} satisfies Translation<typeof source>;

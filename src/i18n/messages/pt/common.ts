import type { Translation } from "../../message.ts";
import type { common as source } from "../pl/common.ts";

export const common = {
  "footer.howItWorks": "Como funciona",
  "footer.feedback": "Dê-nos a sua opinião",
  "footer.opensInNewTab": "(abre num novo separador)",
  // The English form, until there is a Portuguese one (S-75, question 7 of the plan).
  "footer.feedbackUrl":
    "https://docs.google.com/forms/d/e/1FAIpQLSfifMp9IpuaUKvhFRsGE2_bLOi8MGqYvVZm7wf5YFKcKsITtg/viewform",
  "nav.allCards": "Todas as fichas",
  "language.switchLabel": "Idioma",
  "language.switchName": "{code} {name}, mudar de idioma",
} satisfies Translation<typeof source>;

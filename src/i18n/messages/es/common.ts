import type { Translation } from "../../message.ts";
import type { common as source } from "../pl/common.ts";

export const common = {
  "footer.howItWorks": "Cómo funciona",
  "footer.feedback": "Danos tu opinión",
  "footer.opensInNewTab": "(se abre en una pestaña nueva)",
  // The English form, until there is a Spanish one (S-74, question 8 of the plan).
  "footer.feedbackUrl":
    "https://docs.google.com/forms/d/e/1FAIpQLSfifMp9IpuaUKvhFRsGE2_bLOi8MGqYvVZm7wf5YFKcKsITtg/viewform",
  "nav.allCards": "Todas las fichas",
  "language.switchLabel": "Idioma",
  "language.switchName": "{code} {name}, cambiar idioma",
} satisfies Translation<typeof source>;

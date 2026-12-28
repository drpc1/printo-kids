import type { Translation } from "../../message.ts";
import type { common as source } from "../pl/common.ts";

export const common = {
  "footer.howItWorks": "Cómo funciona",
  "footer.feedback": "Danos tu opinión",
  "footer.opensInNewTab": "(se abre en una pestaña nueva)",
  "footer.feedbackUrl": "https://forms.gle/QWviDUk44HSxWSxG9",
  "nav.allCards": "Todas las fichas",
  "language.switchLabel": "Idioma",
  "language.switchName": "{code} {name}, cambiar idioma",
} satisfies Translation<typeof source>;

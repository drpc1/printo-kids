import type { Translation } from "../../message.ts";
import type { common as source } from "../pl/common.ts";

export const common = {
  "footer.howItWorks": "Como funciona",
  "footer.feedback": "Dê-nos a sua opinião",
  "footer.opensInNewTab": "(abre num novo separador)",
  "footer.feedbackUrl": "https://forms.gle/bPvrEHK4WUu1D87r6",
  "nav.allCards": "Todas as fichas",
  "language.switchLabel": "Idioma",
  "language.switchName": "{code} {name}, mudar de idioma",
} satisfies Translation<typeof source>;

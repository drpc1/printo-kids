import type { Dictionary } from "../../message.ts";

// Texts shared by every page: footer, navigation, language switch.
export const common = {
  "footer.howItWorks": "Jak to działa",
  "footer.feedback": "Podziel się opinią",
  // The component puts a space before it.
  "footer.opensInNewTab": "(otwiera się w nowej karcie)",
  // Anonymous Google Form outside the app, in the language of the page: the parent fills it in voluntarily, nothing
  // from the device is sent (GitHub 292).
  "footer.feedbackUrl": "https://forms.gle/cgw7HiNhspN73CPV8",
  "nav.allCards": "Wszystkie karty",
  "language.switchLabel": "Język",
  // Accessible name of the switch: it starts with the code the button shows, so voice control finds it.
  "language.switchName": "{code} {name}, zmień język",
} as const satisfies Dictionary;

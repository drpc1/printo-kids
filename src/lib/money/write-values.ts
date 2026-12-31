import { languageTag, type LanguageId } from "../../i18n/languages.ts";
import { t } from "../../i18n/t.ts";
import type { MoneyCurrencyId } from "./currencies.ts";

/** Values with the sign of their currency, as the language writes them: "1, 2 i 5 zł", "€1 and €2", "3 €". */
export function writeMoneyValues(language: LanguageId, currency: MoneyCurrencyId, values: readonly number[]): string {
  const joined = new Intl.ListFormat(languageTag(language), { type: "conjunction" }).format(
    values.map((value) => t(language, `money.value.${currency}`, { value })),
  );
  return t(language, `money.list.${currency}`, { values: joined });
}

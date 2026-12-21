declare namespace App {
  interface Locals {
    // The page's language, from its address; an address without a prefix is Polish.
    language: import("./i18n/languages").LanguageId;
    // False on the Polish alias (an address without a prefix).
    languagePrefixed: boolean;
  }
}

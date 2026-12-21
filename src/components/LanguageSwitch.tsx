import { useLanguage } from "@/hooks/useLanguage";
import { availableLanguages } from "@/i18n/languages";
import { t } from "@/i18n/t";
import { writeLanguageChoice } from "@/lib/language-choice";
import { languageSwitchTarget } from "@/lib/language-switch";
import { cn } from "@/lib/utils";

/**
 * The language switch beside the profile corner: one 44 px link with the code of the other language ("EN" on a Polish
 * page, "PL" on an English one), named by its code and native name ("EN English", so voice control finds it by what
 * it shows) and titled in that language. A click remembers the choice on the device and goes to the same page in that
 * language. A host that serves one language (production) shows nothing. Never printed.
 */
export function LanguageSwitch({ className }: { className?: string }) {
  const language = useLanguage();
  const target = languageSwitchTarget(
    language,
    window.location.pathname,
    window.location.search,
    availableLanguages(window.location.hostname),
  );
  if (target === null) {
    return null;
  }
  const other = target.language;

  function remember(): void {
    // Reading window.localStorage throws where the browser blocks storage; the link still moves to the other language.
    try {
      writeLanguageChoice(window.localStorage, other.id);
    } catch {
      // Nothing to remember on this device.
    }
  }

  return (
    <a
      href={target.href}
      hrefLang={other.hreflang}
      lang={other.tag}
      aria-label={`${other.id.toUpperCase()} ${other.nativeName}`}
      title={t(other.id, "language.switchLabel")}
      onClick={remember}
      className={cn(
        "text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring/50 inline-flex size-11 shrink-0 items-center justify-center rounded-md text-base outline-none focus-visible:ring-[3px] print:hidden",
        className,
      )}
    >
      {other.id.toUpperCase()}
    </a>
  );
}

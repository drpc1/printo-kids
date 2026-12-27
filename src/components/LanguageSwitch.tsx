import { useRef, useState, type MouseEvent } from "react";
import { DIALOG_ROW_CLASS } from "@/components/dialog-row";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useLanguage } from "@/hooks/useLanguage";
import { availableLanguages, type LanguageId } from "@/i18n/languages";
import { t } from "@/i18n/t";
import { writeLanguageChoice } from "@/lib/language-choice";
import { languageSwitchTargets } from "@/lib/language-switch";
import { cn } from "@/lib/utils";

/**
 * The language switch beside the profile corner: one 44 px button with the code of the page's language ("PL"), which
 * opens a list of the available languages, alphabetically, each by its own name
 * with the country of its variant. A click on one remembers it on the device and goes to
 * the same page in that language. The language of the page is a link too: it is remembered and the list closes, without
 * a reload that would drop the card on the screen. A host that serves one language shows nothing. Never printed.
 */
export function LanguageSwitch({ className }: { className?: string }) {
  const language = useLanguage();
  const [open, setOpen] = useState(false);
  const currentLink = useRef<HTMLAnchorElement>(null);
  const targets = languageSwitchTargets(
    language,
    window.location.pathname,
    window.location.search,
    availableLanguages(window.location.hostname),
  );
  const current = targets.find((target) => target.language.id === language)?.language;
  if (current === undefined) {
    return null;
  }

  function choose(event: MouseEvent, id: LanguageId): void {
    // Reading window.localStorage throws where the browser blocks storage; the link still moves to the other language.
    try {
      writeLanguageChoice(window.localStorage, id);
    } catch {
      // Nothing to remember on this device.
    }
    if (id === language) {
      event.preventDefault();
    }
    // Closed before the page is left, so Back does not bring it back with the list open.
    setOpen(false);
  }

  const code = current.id.toUpperCase();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          aria-label={t(language, "language.switchName", { code, name: current.nativeName })}
          title={t(language, "language.switchLabel")}
          className={cn("text-muted-foreground size-11 p-0 text-xl font-normal print:hidden", className)}
        >
          {code}
        </Button>
      </DialogTrigger>
      <DialogContent
        className={cn("max-h-[calc(100dvh-2rem)]")}
        closeLabel={t(language, "dialog.close")}
        onOpenAutoFocus={(event) => {
          // The dialog skips links and would start at the close control; the list starts at the language of the page.
          event.preventDefault();
          currentLink.current?.focus();
        }}
      >
        <DialogTitle className={cn("sr-only")}>{t(language, "language.switchLabel")}</DialogTitle>
        <div className={cn("flex flex-col gap-2")}>
          {targets.map(({ language: option, href }) => (
            <Button
              key={option.id}
              asChild
              variant="ghost"
              className={cn(DIALOG_ROW_CLASS, "w-full", option.id === language && "bg-muted")}
            >
              <a
                ref={option.id === language ? currentLink : undefined}
                href={href}
                hrefLang={option.hreflang}
                lang={option.tag}
                aria-current={option.id === language ? "true" : undefined}
                onClick={(event) => {
                  choose(event, option.id);
                }}
              >
                {`${option.nativeName} (${option.nativeCountry})`}
              </a>
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

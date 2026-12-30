import { useEffect, useRef, useState, type ReactNode } from "react";
import { Printer, TabletSmartphone } from "lucide-react";
import { ACTION_BUTTON_CLASS, GenerateButton } from "@/components/GenerateButton";
import { ProfileCorner } from "@/components/ProfileCorner";
import { ReprintDialog } from "@/components/ReprintDialog";
import { RememberedNote } from "@/components/RememberedNote";
import { Button } from "@/components/ui/button";
import type { RememberNote } from "@/hooks/useCardSettings";
import type { ProfileCornerHandlers } from "@/hooks/useChildProfileVisit";
import { useLanguage } from "@/hooks/useLanguage";
import { useSheetPicturesReady } from "@/hooks/useSheetPicturesReady";
import { t } from "@/i18n/t";
import type { CardSettingsMap } from "@/lib/card-settings";
import type { ChildProfile } from "@/lib/child-profiles";
import type { SheetCharacterId } from "@/lib/sheet/character";
import { cn } from "@/lib/utils";

/**
 * The page shell of a card generator: the profile corner, the settings row, "Zapamiętane dla …", Generuj and Drukuj,
 * and the card under them. Before the first card the row sits above a large Generuj; after it the row, Generuj and
 * Drukuj sit above the card. The page owns the card's rules: it passes its settings controls as `controls`, its
 * drawing as `sheet`, and what Generuj does as `onGenerate`. The shell blocks Generuj while the page waits for the
 * parent to pick a child, marks `#worksheet-home` as showing a sheet, and keeps every control out of the print.
 */
export function CardPage({
  profiles,
  activeId,
  ask,
  waitingForChild,
  barCharacter,
  corner,
  newProfileCards,
  note,
  sheetShown,
  controls,
  sheet,
  onGenerate,
  generateFailed,
  failedText,
  printDisabled = false,
  printedBefore = false,
  onRegenerate,
  onPrinted,
  onPlay,
  playDisabled = false,
}: {
  profiles: readonly ChildProfile[];
  activeId: string | null;
  ask: boolean;
  waitingForChild: boolean;
  barCharacter: SheetCharacterId;
  corner: ProfileCornerHandlers;
  /** Omit when a new profile has no card settings to start with (the maze starts a new profile at its default level). */
  newProfileCards?: CardSettingsMap;
  note: RememberNote | null;
  sheetShown: boolean;
  controls: ReactNode;
  sheet: ReactNode;
  onGenerate: () => void;
  generateFailed: boolean;
  failedText?: string;
  /** True while the shown bar has no card to print (the maze after a level change it could not lay out). */
  printDisabled?: boolean;
  /** True while the shown card was already sent to print: Drukuj then asks before printing it again. */
  printedBefore?: boolean;
  /** What Generuj does; "Nowa karta" in the reprint dialog calls it. It does not print: the next Drukuj does. */
  onRegenerate?: () => void;
  /** Called right before every print (button, dialog, Ctrl+P) so the page can mark the card printed. Idempotent. */
  onPrinted?: () => void;
  /**
   * Opens the card's game view ("Rozwiąż na ekranie", PRD US-43). Only a card that can be solved on screen passes it;
   * without it the row has Generuj and Drukuj only.
   */
  onPlay?: () => void;
  /** True while the shown bar has no card to play. */
  playDisabled?: boolean;
}) {
  const language = useLanguage();
  const failed = failedText ?? t(language, "cardPage.failed");
  const [reprintOpen, setReprintOpen] = useState(false);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const picturesReady = useSheetPicturesReady(root, sheet);
  const onPrintedRef = useRef(onPrinted);
  useEffect(() => {
    onPrintedRef.current = onPrinted;
  });

  useEffect(() => {
    const main = document.getElementById("worksheet-home");
    if (main === null) {
      return;
    }
    main.classList.toggle("has-sheet", sheetShown);
    main.classList.toggle("justify-start", sheetShown);
    main.classList.toggle("justify-center", !sheetShown);
  }, [sheetShown]);

  // The shell outlives this island only until the next page load, but a client-side navigation must not inherit the
  // classes of this page's last card.
  useEffect(
    () => () => {
      const main = document.getElementById("worksheet-home");
      main?.classList.remove("has-sheet", "justify-start");
      main?.classList.add("justify-center");
    },
    [],
  );

  function handleGenerate(): void {
    if (waitingForChild) {
      return;
    }
    onGenerate();
  }

  // Ctrl+P and the browser menu print what is on the page; they cannot be interrupted, but they mark the card printed.
  useEffect(() => {
    const mark = (): void => onPrintedRef.current?.();
    window.addEventListener("beforeprint", mark);
    return () => {
      window.removeEventListener("beforeprint", mark);
    };
  }, []);

  // Every window.print() runs synchronously inside the click that asked for it. Safari (iOS and macOS) blocks a print
  // called outside a user gesture ("Automatyczne drukowanie w witrynie zostało zablokowane"), so nothing here prints
  // from an effect or after a render. Marking the card first is a plain state update and does not end the gesture.
  // For the same reason a click cannot wait for the pictures of the card: Drukuj is off until they are loaded.
  function printNow(): void {
    onPrintedRef.current?.();
    window.print();
  }

  function handlePrint(): void {
    if (printedBefore) {
      setReprintOpen(true);
      return;
    }
    printNow();
  }

  function handlePrintSame(): void {
    setReprintOpen(false);
    printNow();
  }

  // "Nowa karta" lays out a new card and closes the dialog without printing. The new card is not printed yet, so the
  // next Drukuj prints it at once, inside its own click.
  function handleNewCard(): void {
    setReprintOpen(false);
    if (waitingForChild || onRegenerate === undefined) {
      return;
    }
    onRegenerate();
  }

  // One row for every card, before and after the first card. A phone wraps it into lines that start at the left edge
  // and sit one gap apart; from sm up it centers before the first card and starts at the left after it.
  const settingsRow = (
    <div
      className={cn(
        "flex w-full min-w-0 flex-wrap items-center gap-3 max-sm:gap-2",
        !sheetShown && "justify-center max-sm:justify-start",
      )}
    >
      {controls}
      {sheetShown && generateFailed ? <FailedNote text={failed} /> : null}
    </div>
  );

  return (
    <div ref={setRoot} className={cn("flex w-full flex-col items-center gap-4")}>
      <ProfileCorner
        profiles={profiles}
        activeId={activeId}
        barCharacter={barCharacter}
        ask={ask}
        onCreated={corner.onCreated}
        onChoose={corner.onChoose}
        onFavoriteSaved={corner.onFavoriteSaved}
        onDeleted={corner.onDeleted}
        onClearProfile={corner.onClearProfile}
        newProfileCards={newProfileCards}
      />
      {sheetShown ? (
        <div className={cn("flex w-full flex-col gap-3 print:hidden")}>
          {settingsRow}
          <RememberedNote note={note} profileActive={activeId !== null} />
          {/* With a game a phone wraps it onto its own full-width line under Generuj and Drukuj; from sm up it sits
              between them. */}
          <div
            className={cn(
              "flex w-full items-center gap-3 sm:gap-4",
              onPlay !== undefined && "flex-wrap sm:flex-nowrap",
            )}
          >
            <GenerateButton
              onClick={handleGenerate}
              tone="quiet"
              disabled={waitingForChild}
              className="flex-1 sm:flex-none"
            />
            {onPlay !== undefined ? (
              <Button
                type="button"
                variant="outline"
                onClick={onPlay}
                disabled={playDisabled}
                className={cn(ACTION_BUTTON_CLASS, "order-last w-full sm:order-none sm:w-auto sm:flex-none")}
              >
                <TabletSmartphone aria-hidden />
                {t(language, "play.open")}
              </Button>
            ) : null}
            <Button
              type="button"
              variant="default"
              onClick={handlePrint}
              disabled={printDisabled || !picturesReady}
              className={cn(ACTION_BUTTON_CLASS, "flex-1 sm:ml-auto sm:flex-none")}
            >
              <Printer aria-hidden />
              {t(language, "cardPage.print")}
            </Button>
          </div>
        </div>
      ) : (
        <div className={cn("flex flex-col items-center gap-6 print:hidden")}>
          {settingsRow}
          <RememberedNote note={note} profileActive={activeId !== null} />
          <GenerateButton onClick={handleGenerate} tone="hero" disabled={waitingForChild} />
          {generateFailed ? <FailedNote text={failed} /> : null}
        </div>
      )}
      {sheet}
      <ReprintDialog
        open={reprintOpen}
        onOpenChange={setReprintOpen}
        onNewCard={handleNewCard}
        onSameCard={handlePrintSame}
      />
    </div>
  );
}

function FailedNote({ text }: { text: string }) {
  return (
    <p role="alert" className={cn("text-destructive text-sm")}>
      {text}
    </p>
  );
}

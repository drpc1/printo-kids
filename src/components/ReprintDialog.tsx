import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";

/**
 * Asked when Drukuj is pressed on a card that was already printed (PRD US-22): the child would get the same task twice.
 * One dialog for every card page; it only reports the choice, the page decides what each choice does.
 */
export function ReprintDialog({
  open,
  onOpenChange,
  onNewCard,
  onSameCard,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNewCard: () => void;
  onSameCard: () => void;
}) {
  const language = useLanguage();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn("pb-3 print:hidden")}
        closeLabel={t(language, "dialog.close")}
        header={<DialogTitle>{t(language, "reprint.title")}</DialogTitle>}
      >
        <DialogHeader>
          <DialogDescription>{t(language, "reprint.description")}</DialogDescription>
        </DialogHeader>
        <DialogFooter className={cn("mt-3 print:hidden")}>
          <Button type="button" variant="outline" onClick={onSameCard} className={cn("print:hidden")}>
            {t(language, "reprint.same")}
          </Button>
          <Button type="button" onClick={onNewCard} className={cn("print:hidden")}>
            {t(language, "reprint.new")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

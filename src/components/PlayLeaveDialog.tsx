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

/** Asked before leaving a game in progress. The only text in the game view: the parent reads it, not the child. */
export function LeaveDialog({ open, onStay, onLeave }: { open: boolean; onStay: () => void; onLeave: () => void }) {
  const language = useLanguage();
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          onStay();
        }
      }}
    >
      <DialogContent showCloseButton={false} className={cn("pb-4 print:hidden")}>
        <DialogHeader>
          <DialogTitle>{t(language, "play.leave.title")}</DialogTitle>
          <DialogDescription>{t(language, "play.leave.description")}</DialogDescription>
        </DialogHeader>
        <DialogFooter className={cn("mt-2 items-center gap-3 sm:items-center")}>
          <Button type="button" variant="ghost" size="sm" onClick={onLeave}>
            {t(language, "play.exit")}
          </Button>
          <Button type="button" autoFocus onClick={onStay} className={cn("h-14 w-full text-lg sm:w-auto sm:px-10")}>
            {t(language, "play.leave.stay")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

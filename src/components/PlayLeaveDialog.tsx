import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/** Asked before leaving a game in progress. The only text in the game view: the parent reads it, not the child. */
export function LeaveDialog({ open, onStay, onLeave }: { open: boolean; onStay: () => void; onLeave: () => void }) {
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
          <DialogTitle>Gra trwa. Wyjść?</DialogTitle>
          <DialogDescription>Plansza nie zostanie zapisana.</DialogDescription>
        </DialogHeader>
        <DialogFooter className={cn("mt-2 items-center gap-3 sm:items-center")}>
          <Button type="button" variant="ghost" size="sm" onClick={onLeave}>
            Wyjdź
          </Button>
          <Button type="button" autoFocus onClick={onStay} className={cn("h-14 w-full text-lg sm:w-auto sm:px-10")}>
            Zostań
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

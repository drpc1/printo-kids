import type { PointerEvent, ReactNode } from "react";
import { ArrowRight, CornerDownLeft, Delete } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";

/** Upright: two rows, 1–5 and the backspace, 6–0 and "gotowe". This is the order of the buttons. */
const KEYS = ["1", "2", "3", "4", "5", "erase", "6", "7", "8", "9", "0", "done"] as const;

type Key = (typeof KEYS)[number];

/**
 * Sideways (`play-wide`) the same buttons stand in a 3 × 4 grid beside the board: 1–9, then the backspace, 0 and
 * "gotowe". One set of buttons, reordered by CSS, so every key exists once for tests and screen readers.
 */
const WIDE_ORDER: Record<Key, string> = {
  "1": "play-wide:order-1",
  "2": "play-wide:order-2",
  "3": "play-wide:order-3",
  "4": "play-wide:order-4",
  "5": "play-wide:order-5",
  "6": "play-wide:order-6",
  "7": "play-wide:order-7",
  "8": "play-wide:order-8",
  "9": "play-wide:order-9",
  erase: "play-wide:order-10",
  "0": "play-wide:order-11",
  done: "play-wide:order-12",
};

/**
 * The digit keypad of a game view (PRD US-52, glossary "Klawiatura cyfr"): the view's own keyboard, not the system's.
 * Digits 0–9, the backspace and "gotowe" (↵, it ends the entry) or, where it leads to the next field, "dalej" (→), with
 * no words; always on screen, and with no selected field every key is
 * faint and off. It knows no card: the card's view turns the keys into changes of its state (the rules of a digit live
 * in `src/lib/play/digit-entry.ts`).
 *
 * A key acts on `click` only, the one way for a finger, a mouse and a screen reader. `pointerdown` only keeps the focus
 * where it is (on the view), so Enter on a computer keyboard ends the entry instead of pressing the last tapped key.
 */
export function DigitKeypad({
  disabled,
  digitDisabled,
  eraseDisabled,
  doneKey = "done",
  doneDisabled = false,
  wide = "grid",
  onDigit,
  onErase,
  onDone,
}: {
  /** No field selected: every key is off. */
  disabled: boolean;
  /** Whether this digit key is off: the field is full, or the digit cannot stand in it. */
  digitDisabled: (digit: string) => boolean;
  /** The backspace has nothing to do: it is off. */
  eraseDisabled: boolean;
  /** What the last key shows and is called: "gotowe" (↵) or, in a card where it leads on, "dalej" (→). */
  doneKey?: "done" | "next";
  /** The last key is off although a field is selected. */
  doneDisabled?: boolean;
  /** Sideways: the 3 × 4 grid beside the board, or the two rows as upright, as wide as the parent. */
  wide?: "grid" | "rows";
  onDigit: (digit: string) => void;
  onErase: () => void;
  onDone: () => void;
}) {
  const language = useLanguage();
  const DoneIcon = doneKey === "next" ? ArrowRight : CornerDownLeft;

  function button(key: Key): ReactNode {
    const isDigit = key !== "erase" && key !== "done";
    const off =
      disabled ||
      (isDigit && digitDisabled(key)) ||
      (key === "erase" && eraseDisabled) ||
      (key === "done" && doneDisabled);
    const label =
      key === "erase" ? t(language, "play.keypad.erase") : key === "done" ? t(language, `play.keypad.${doneKey}`) : key;
    return (
      <button
        key={key}
        type="button"
        aria-label={label}
        data-key={key}
        disabled={off}
        onPointerDown={(event: PointerEvent<HTMLButtonElement>) => {
          event.preventDefault();
        }}
        onClick={() => {
          if (key === "erase") {
            onErase();
          } else if (key === "done") {
            onDone();
          } else {
            onDigit(key);
          }
        }}
        className={cn(
          "bg-card border-border text-foreground flex h-14 min-w-0 items-center justify-center rounded-2xl border-[3px] p-0 text-[26px] font-bold transition-transform outline-none [-webkit-tap-highlight-color:transparent]",
          wide === "grid"
            ? ["play-wide:h-[clamp(52px,13vh,60px)]", WIDE_ORDER[key]]
            : "play-wide:h-[52px] play-roomy:h-[68px] play-roomy:text-[30px]",
          "focus-visible:ring-ring/50 enabled:active:border-primary focus-visible:ring-[3px] enabled:active:scale-95 disabled:opacity-35",
        )}
      >
        {key === "erase" ? (
          <Delete aria-hidden className={cn("size-8")} />
        ) : key === "done" ? (
          <DoneIcon aria-hidden className={cn("size-8")} />
        ) : (
          key
        )}
      </button>
    );
  }

  return (
    <div
      data-digit-keypad=""
      role="group"
      aria-label={t(language, "play.keypad")}
      className={cn(
        "grid w-[min(calc(100vw-12px),400px)] grid-cols-6 gap-1.5",
        wide === "grid" ? "play-wide:w-[clamp(168px,24vw,210px)] play-wide:grid-cols-3" : "play-wide:w-full",
      )}
    >
      {KEYS.map((key) => button(key))}
    </div>
  );
}

import { cn } from "@/lib/utils";

/**
 * A palette button of a game view (symbol or eraser). `used` marks a symbol whose count is spent: the button shows
 * a hollow dashed slot and the parent disables it. The size follows the number of tools (`--tools`) set by the parent;
 * `className` (merged with `cn()`) lets a card with more tools set another size (Poziom 4 of "Kodowanie").
 */
export function PaletteButton({
  label,
  symbol,
  active,
  used,
  disabled,
  onPress,
  className,
  children,
}: {
  label: string;
  symbol?: number;
  active: boolean;
  /**
   * A row's worth of this symbol is on the board and it cannot be picked. The button turns into a hollow dashed slot
   * with a faint symbol instead of graying out: some symbols (the moon) are gray themselves, and a gray symbol on a
   * solid button looked blocked to a child (test 2026-12-02).
   */
  used: boolean;
  disabled: boolean;
  onPress: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      data-symbol={symbol}
      data-used={used || undefined}
      disabled={disabled}
      onClick={onPress}
      className={cn(
        "bg-card border-border flex aspect-square items-center justify-center rounded-2xl border-[3px] p-1.5 transition-transform outline-none [-webkit-tap-highlight-color:transparent]",
        "play-wide:size-[clamp(56px,13vh,80px)] size-[clamp(56px,calc((100vw_-_12px_-_(var(--tools)_-_1)_*_8px)_/_var(--tools)),88px)]",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:opacity-40",
        active && "border-primary ring-primary/40 scale-105 ring-4",
        used && "border-dashed bg-transparent disabled:opacity-100 [&>*]:opacity-25",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** The big round button of a game view: ✓ ("Sprawdź") and the next card ("Nowa …"). */
export function RoundButton({
  label,
  onPress,
  disabled = false,
  className,
  children,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onPress}
      disabled={disabled}
      className={cn(
        "bg-primary text-primary-foreground play-wide:size-20 flex size-16 items-center justify-center rounded-full shadow-md outline-none [-webkit-tap-highlight-color:transparent]",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:opacity-25 motion-reduce:animate-none",
        className,
      )}
    >
      {children}
    </button>
  );
}

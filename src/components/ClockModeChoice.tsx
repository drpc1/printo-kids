import { LevelChoice } from "@/components/LevelChoice";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { CLOCK_MODES, type ClockModeId } from "@/lib/clock/levels";

/**
 * The "Tryb: …" button of the "Zegar" page and the dialog listing the three modes (Odczytaj, Dorysuj, Połącz), each
 * with half a sentence about what the child does. A thin wrapper over `LevelChoice`, like `CategoryChoice`.
 */
export function ClockModeChoice({
  modeId,
  open,
  onOpenChange,
  onSelect,
  disabled = false,
}: {
  modeId: ClockModeId;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (id: ClockModeId) => void;
  disabled?: boolean;
}) {
  const language = useLanguage();
  const options = CLOCK_MODES.map((mode) => ({
    id: mode.id,
    label: t(language, mode.labelKey),
    description: t(language, mode.descriptionKey),
  }));
  const selected = options.find((option) => option.id === modeId) ?? options[0];
  return (
    <LevelChoice
      label={t(language, "bar.mode")}
      dialogTitle={t(language, "bar.chooseMode")}
      level={selected}
      levels={options}
      open={open}
      onOpenChange={onOpenChange}
      onSelect={onSelect}
      disabled={disabled}
    />
  );
}

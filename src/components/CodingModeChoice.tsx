import { LevelChoice } from "@/components/LevelChoice";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { CODING_MODES, type CodingModeId } from "@/lib/coding/levels";

/**
 * The "Tryb: …" button of the "Kodowanie" page and the dialog listing the two modes (Zapisz, Wykonaj), each with half
 * a sentence about what the child does. A thin wrapper over `LevelChoice`, like `ClockModeChoice`.
 */
export function CodingModeChoice({
  modeId,
  open,
  onOpenChange,
  onSelect,
  disabled = false,
}: {
  modeId: CodingModeId;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (id: CodingModeId) => void;
  disabled?: boolean;
}) {
  const language = useLanguage();
  const options = CODING_MODES.map((mode) => ({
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

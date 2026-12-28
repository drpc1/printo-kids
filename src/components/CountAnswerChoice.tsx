import { LevelChoice } from "@/components/LevelChoice";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { COUNT_ANSWER_MODES, type CountAnswerMode } from "@/lib/count/levels";

/**
 * The "Odpowiedź: …" button of the "Policz" page and the dialog listing how the child shows the result (dots, a
 * circled number, a written number), each with half a sentence. A thin wrapper over `LevelChoice`, like
 * `ClockModeChoice`.
 */
export function CountAnswerChoice({
  answerMode,
  open,
  onOpenChange,
  onSelect,
  disabled = false,
}: {
  answerMode: CountAnswerMode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (id: CountAnswerMode) => void;
  disabled?: boolean;
}) {
  const language = useLanguage();
  const options = COUNT_ANSWER_MODES.map((mode) => ({
    id: mode.id,
    label: t(language, mode.labelKey),
    description: t(language, mode.descriptionKey),
  }));
  const selected = options.find((option) => option.id === answerMode) ?? options[0];
  return (
    <LevelChoice
      label={t(language, "bar.answer")}
      dialogTitle={t(language, "bar.chooseAnswer")}
      level={selected}
      levels={options}
      open={open}
      onOpenChange={onOpenChange}
      onSelect={onSelect}
      disabled={disabled}
    />
  );
}

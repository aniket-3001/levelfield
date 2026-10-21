import type { Mode } from '@levelfield/contracts';
import { useTranslation } from 'react-i18next';

export function ModeChip({ mode }: { mode: Mode }) {
  const { t } = useTranslation();
  return (
    <span className="chip chip-mode" data-mode={mode}>
      {t(`mode.${mode}`)}
    </span>
  );
}

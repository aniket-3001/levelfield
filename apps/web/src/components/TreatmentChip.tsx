import type { Treatment } from '@levelfield/contracts';
import { useTranslation } from 'react-i18next';

export function TreatmentChip({ treatment }: { treatment: Treatment }) {
  const { t } = useTranslation();
  return (
    <span className="chip chip-treatment" data-treatment={treatment}>
      {t(`treatment.${treatment}`)}
    </span>
  );
}

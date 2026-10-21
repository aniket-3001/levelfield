import type { Provenance } from '@levelfield/contracts';
import { ageMinutes, ageParts } from '@levelfield/core';
import { useTranslation } from 'react-i18next';
import { ModeChip } from './ModeChip';

export function ProvenanceChip({ prov, now }: { prov: Provenance; now?: Date }) {
  const { t } = useTranslation();
  const { value, unit } = ageParts(ageMinutes(prov, now ?? new Date()));
  // Never pass count 0 into a plural key: under a minute reads "just now".
  const age = value < 1 ? t('age.justNow') : t(`age.${unit}`, { count: value });
  return (
    <span className="chip-prov">
      <span>
        {prov.source} · {age}
      </span>
      <ModeChip mode={prov.mode} />
    </span>
  );
}

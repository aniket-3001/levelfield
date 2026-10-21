import { useTranslation } from 'react-i18next';

export function Skeleton({ blocks = 3 }: { blocks?: number }) {
  const { t } = useTranslation();
  return (
    <div role="status" aria-label={t('loading')} aria-busy="true" className="skeleton-list">
      {Array.from({ length: blocks }, (_, i) => (
        <div key={i} className="skeleton" />
      ))}
    </div>
  );
}

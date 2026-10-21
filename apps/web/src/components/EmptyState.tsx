import { useTranslation } from 'react-i18next';

export function EmptyState() {
  const { t } = useTranslation();
  return (
    <section className="tile tile-neutral">
      <p className="state-title">{t('fleet.empty.title')}</p>
      <p className="muted">{t('fleet.empty.next')}</p>
    </section>
  );
}

import { useTranslation } from 'react-i18next';

export function ErrorCard() {
  const { t } = useTranslation();
  return (
    <section className="tile tile-neutral" role="alert">
      <p className="state-title">{t('error.title')}</p>
      <p className="muted">{t('error.next')}</p>
    </section>
  );
}

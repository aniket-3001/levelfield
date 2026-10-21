import { useTranslation } from 'react-i18next';

export const TABS = ['fleet', 'plan', 'prove', 'ask', 'me'] as const;
export type TabId = (typeof TABS)[number];

/** Only Fleet exists in this slice; the rest are shown honestly as not built yet. */
export function TabBar({ active, onSelect }: { active: TabId; onSelect: (tab: TabId) => void }) {
  const { t } = useTranslation();
  return (
    <nav className="tabbar" aria-label={t('nav.label')}>
      {TABS.map((tab) => {
        const built = tab === 'fleet';
        return (
          <button
            key={tab}
            type="button"
            className="tabbar-item tap"
            aria-current={built && active === tab ? 'page' : undefined}
            aria-disabled={built ? undefined : 'true'}
            title={built ? undefined : t('nav.soon')}
            onClick={built ? () => onSelect(tab) : undefined}
          >
            {t(`nav.${tab}`)}
          </button>
        );
      })}
    </nav>
  );
}

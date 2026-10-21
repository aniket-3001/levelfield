import { useCallback, useState } from 'react';
import { fetchFleet, fetchTransformer } from './api/client';
import { LanguageSwitch } from './components/LanguageSwitch';
import { TabBar } from './components/TabBar';
import { FleetScreen } from './screens/FleetScreen';
import { TransformerScreen } from './screens/TransformerScreen';

export function App() {
  const [selected, setSelected] = useState<string | null>(null);
  // Window length comes from the fleet response; 8 is the seed's supply window until it arrives.
  const [windowHours, setWindowHours] = useState(8);
  const loadFleet = useCallback(
    () =>
      fetchFleet().then((f) => {
        setWindowHours(f.windowHours);
        return f;
      }),
    [],
  );
  return (
    <>
      <header className="topbar">
        <span className="brand">LevelField</span>
        <LanguageSwitch />
      </header>
      <main className="main">
        {selected === null ? (
          <FleetScreen load={loadFleet} onOpen={setSelected} />
        ) : (
          <TransformerScreen
            key={selected}
            load={() => fetchTransformer(selected)}
            windowHours={windowHours}
            onBack={() => setSelected(null)}
          />
        )}
      </main>
      <TabBar active="fleet" onSelect={() => setSelected(null)} />
    </>
  );
}

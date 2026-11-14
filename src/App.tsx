import { Carrousel } from './components/Carrousel';
import { KleiFilters } from './components/KleiFilters';
import { Kop } from './components/Kop';
import { Kopregel } from './components/Kopregel';
import { LaatsteVideo } from './components/LaatsteVideo';
import { NietTeKoop } from './components/NietTeKoop';
import { Voet } from './components/Voet';
import { useMinderBeweging } from './hooks/useMinderBeweging';

export function App() {
  const minder = useMinderBeweging();
  return (
    <>
      <KleiFilters />
      <Kopregel />
      <main id="inhoud">
        <Kop minderBeweging={minder} />
        <LaatsteVideo minderBeweging={minder} />
        <Carrousel minderBeweging={minder} />
        <NietTeKoop minderBeweging={minder} />
      </main>
      <Voet />
    </>
  );
}

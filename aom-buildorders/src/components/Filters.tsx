import React from 'react';
import styles from '../styles';
import { GodsMap } from '../types';

interface FiltersProps {
  gods: GodsMap;
  apiAvailable: boolean;
  source: 'api' | 'local';
  selectedCiv: string;
  selectedGod: string;
  onSourceChange: (source: 'api' | 'local') => void;
  onCivChange: (civ: string) => void;
  onGodChange: (god: string) => void;
}

export function Filters({
  gods,
  apiAvailable,
  source,
  selectedCiv,
  selectedGod,
  onSourceChange,
  onCivChange,
  onGodChange,
}: FiltersProps) {
  const allGodNames = Object.values(gods).flat();
  const filteredGods = selectedCiv ? gods[selectedCiv] || [] : allGodNames;

  return (
    <>
      {apiAvailable && (
        <div style={styles.sourceToggle}>
          <button
            onClick={() => onSourceChange('api')}
            style={source === 'api' ? styles.activeBtn : styles.inactiveBtn}
          >
            ⚡ Oráculo en línea
          </button>
          <button
            onClick={() => onSourceChange('local')}
            style={source === 'local' ? styles.activeBtn : styles.inactiveBtn}
          >
            📜 Pergaminos locales
          </button>
        </div>
      )}

      <div style={styles.filters}>
        <div style={styles.selectWrap}>
          <span style={styles.selectIcon}>🏰</span>
          <select
            value={selectedCiv}
            onChange={e => onCivChange(e.target.value)}
            style={styles.select}
          >
            <option value="">Todas las civilizaciones</option>
            {Object.keys(gods).map(civ => (
              <option key={civ} value={civ}>{civ}</option>
            ))}
          </select>
        </div>

        <div style={styles.selectWrap}>
          <span style={styles.selectIcon}>⚜️</span>
          <select
            value={selectedGod}
            onChange={e => onGodChange(e.target.value)}
            style={styles.select}
          >
            <option value="">Elige tu deidad</option>
            {filteredGods.map(god => (
              <option key={god} value={god}>{god}</option>
            ))}
          </select>
        </div>
      </div>
    </>
  );
}

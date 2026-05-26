import React, { useState, useEffect } from 'react';
import styles from './styles';
import { GodsMap, ApiBuildOrder, CustomBuildOrder, localGods } from './types';
import { fetchGods, fetchBuildOrders, fetchCustomBuildOrders, deleteCustomBuildOrder } from './api';
import { Header, Footer } from './components/Header';
import { Filters } from './components/Filters';
import { ApiBuildOrderCard } from './components/ApiBuildOrderCard';
import { BuildOrderForm } from './components/BuildOrderForm';

const { ipcRenderer } = (window as any).require('electron');

export default function App() {
  const [gods, setGods] = useState<GodsMap>({});
  const [selectedGod, setSelectedGod] = useState('');
  const [selectedCiv, setSelectedCiv] = useState('');
  const [apiBuildOrders, setApiBuildOrders] = useState<ApiBuildOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiAvailable, setApiAvailable] = useState(false);
  const [source, setSource] = useState<'api' | 'local'>('api');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [customBuildOrders, setCustomBuildOrders] = useState<CustomBuildOrder[]>([]);

  useEffect(() => {
    fetchGods()
      .then(data => { setGods(data); setApiAvailable(true); })
      .catch(() => {
        setGods({ Todos: Object.keys(localGods) });
        setSource('local');
      });
  }, []);

  useEffect(() => {
    if (!selectedGod || source === 'local') return;
    setLoading(true);
    fetchBuildOrders(selectedGod)
      .then(data => { setApiBuildOrders(data); setLoading(false); })
      .catch(() => { setApiBuildOrders([]); setLoading(false); });
  }, [selectedGod, source]);

  const loadCustomBuildOrders = () => {
    fetchCustomBuildOrders()
      .then(setCustomBuildOrders)
      .catch(() => setCustomBuildOrders([]));
  };

  useEffect(() => {
    if (apiAvailable) loadCustomBuildOrders();
  }, [apiAvailable]);

  const handleDeleteCustom = async (id: number) => {
    await deleteCustomBuildOrder(id);
    loadCustomBuildOrders();
  };

  const openOverlay = (buildData: any) => {
    ipcRenderer.send('open-overlay', buildData);
  };

  const handleCivChange = (civ: string) => {
    setSelectedCiv(civ);
    setSelectedGod('');
  };

  const localBuild = selectedGod ? localGods[selectedGod] : null;

  const AGE_ICONS: Record<string, string> = { Archaic: '🏺', Classical: '⚔️', Heroic: '🛡️', Mythic: '👑' };

  return (
    <div style={styles.container}>
      <Header />

      <Filters
        gods={gods}
        apiAvailable={apiAvailable}
        source={source}
        selectedCiv={selectedCiv}
        selectedGod={selectedGod}
        onSourceChange={setSource}
        onCivChange={handleCivChange}
        onGodChange={setSelectedGod}
      />

      {loading && <p style={styles.loading}>⏳ Consultando los antiguos pergaminos...</p>}

      {/* API Build Orders */}
      {source === 'api' && !loading && apiBuildOrders.length > 0 && (
        <div>
          {apiBuildOrders.map((bo, idx) => (
            <ApiBuildOrderCard key={idx} buildOrder={bo} onOpenOverlay={openOverlay} />
          ))}
        </div>
      )}

      {source === 'api' && !loading && selectedGod && apiBuildOrders.length === 0 && (
        <p style={styles.empty}>🔮 Los oráculos no tienen profecías para {selectedGod}.</p>
      )}

      {/* Local fallback */}
      {source === 'local' && localBuild && (
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h2 style={styles.cardTitle}>⚔ {selectedGod}</h2>
            <button
              onClick={() => openOverlay({ god: selectedGod, strategy: localBuild.strategy, ages: localBuild.ages })}
              style={{ ...styles.overlayBtn, marginLeft: 'auto' }}
              title="Abrir overlay mientras jugás"
            >
              🎮 Overlay
            </button>
          </div>
          <p style={styles.strategyText}><strong>📋 Estrategia:</strong> {localBuild.strategy}</p>

          {Object.entries(localBuild.ages).map(([age, steps]) => (
            <div key={age} style={styles.section}>
              <h3 style={styles.age}>{AGE_ICONS[age] ?? '🔱'} {age}</h3>
              <ol style={styles.ol}>
                {steps.map((step, i) => <li key={i} style={styles.li}>{step}</li>)}
              </ol>
            </div>
          ))}

          {localBuild.notes.length > 0 && (
            <div style={styles.notesBox}>
              <h3 style={styles.age}>📖 Notas del Sabio</h3>
              <ul>
                {localBuild.notes.map((note, i) => <li key={i} style={styles.li}>{note}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Create Build Order */}
      <div style={{ textAlign: 'center' as const, margin: '24px 0' }}>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          style={showCreateForm ? styles.activeBtn : styles.inactiveBtn}
        >
          {showCreateForm ? '✕ Cerrar formulario' : '✚ Crear Build Order'}
        </button>
      </div>

      {showCreateForm && (
        <BuildOrderForm gods={gods} onSuccess={loadCustomBuildOrders} />
      )}

      {/* Custom Build Orders */}
      {customBuildOrders.length > 0 && (
        <div>
          <h2 style={{ ...styles.age, textAlign: 'center' as const, fontSize: 18, margin: '28px 0 16px' }}>
            📜 Tus Build Orders Personalizadas
          </h2>
          {customBuildOrders.map(bo => (
            <div key={bo.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <h2 style={styles.cardTitle}>⚔ {bo.god} — {bo.strategy}</h2>
                <span style={styles.author}>{bo.civilization}</span>
                <button
                  onClick={() => openOverlay(bo)}
                  style={{ ...styles.overlayBtn, marginLeft: 'auto' }}
                  title="Abrir overlay mientras jugás"
                >
                  🎮 Overlay
                </button>
                <button
                  onClick={() => handleDeleteCustom(bo.id)}
                  style={{ ...styles.inactiveBtn, padding: '4px 12px', fontSize: 12 }}
                >
                  🗑 Eliminar
                </button>
              </div>

              {bo.strongVs && bo.strongVs.length > 0 && (
                <div style={styles.matchupRow}>
                  <span style={styles.matchupLabel}>💪 Fuerte vs:</span>
                  {bo.strongVs.map((g, i) => <span key={i} style={styles.tagStrong}>{g}</span>)}
                </div>
              )}
              {bo.weakVs && bo.weakVs.length > 0 && (
                <div style={styles.matchupRow}>
                  <span style={styles.matchupLabel}>⚠️ Débil vs:</span>
                  {bo.weakVs.map((g, i) => <span key={i} style={styles.tagWeak}>{g}</span>)}
                </div>
              )}

              {Object.entries(bo.ages).map(([age, steps]) => (
                <div key={age} style={styles.section}>
                  <h3 style={styles.age}>{AGE_ICONS[age] ?? '🔱'} {age}</h3>
                  <ol style={styles.ol}>
                    {steps.map((step, i) => <li key={i} style={styles.li}>{step}</li>)}
                  </ol>
                </div>
              ))}

              {bo.notes.length > 0 && (
                <div style={styles.notesBox}>
                  <h3 style={styles.age}>📖 Notas del Sabio</h3>
                  <ul>
                    {bo.notes.map((note, i) => <li key={i} style={styles.li}>{note}</li>)}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Footer />
    </div>
  );
}

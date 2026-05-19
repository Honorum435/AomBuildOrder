import React, { useState, useEffect } from 'react';
import localBuildOrders from './data/buildorders.json';

const { ipcRenderer } = (window as any).require('electron');

const API_URL = 'http://localhost:3001';

interface Step {
  villagers: { food: number; wood: number; gold: number; favor: number };
  instruction?: string;
  note?: string;
  extra?: string;
}

interface Section {
  age: string;
  steps: Step[];
}

interface ApiBuildOrder {
  title: string;
  god: string;
  civilization: string;
  buildName: string;
  author: string | null;
  sourceUrl: string;
  youtubeUrl: string | null;
  sections: Section[];
}

interface GodBuild {
  strategy: string;
  ages: Record<string, string[]>;
  notes: string[];
}

interface GodsMap {
  [civ: string]: string[];
}

interface CustomBuildOrder {
  id: number;
  god: string;
  civilization: string;
  strategy: string;
  ages: Record<string, string[]>;
  notes: string[];
  createdAt: string;
}

const AGES = ['Archaic', 'Classical', 'Heroic', 'Mythic'];

const localGods = localBuildOrders as Record<string, GodBuild>;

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

  // Create form state
  const [formGod, setFormGod] = useState('');
  const [formStrategy, setFormStrategy] = useState('');
  const [formAges, setFormAges] = useState<Record<string, string>>({ Archaic: '', Classical: '', Heroic: '', Mythic: '' });
  const [formNotes, setFormNotes] = useState('');
  const [formStrongVs, setFormStrongVs] = useState<string[]>([]);
  const [formWeakVs, setFormWeakVs] = useState<string[]>([]);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Load gods list from API
  useEffect(() => {
    fetch(`${API_URL}/gods`)
      .then(r => r.json())
      .then((data: GodsMap) => {
        setGods(data);
        setApiAvailable(true);
      })
      .catch(() => {
        // Fallback: build gods from local data
        const fallbackGods: GodsMap = { Todos: Object.keys(localGods) };
        setGods(fallbackGods);
        setSource('local');
      });
  }, []);

  // Fetch build orders when god changes
  useEffect(() => {
    if (!selectedGod || source === 'local') return;
    setLoading(true);
    fetch(`${API_URL}/build-orders/${encodeURIComponent(selectedGod)}`)
      .then(r => r.json())
      .then(data => {
        setApiBuildOrders(data.buildOrders || []);
        setLoading(false);
      })
      .catch(() => {
        setApiBuildOrders([]);
        setLoading(false);
      });
  }, [selectedGod, source]);

  // Fetch custom build orders
  const fetchCustomBuildOrders = () => {
    fetch(`${API_URL}/build-orders/custom`)
      .then(r => r.json())
      .then(data => setCustomBuildOrders(data.buildOrders || []))
      .catch(() => setCustomBuildOrders([]));
  };

  useEffect(() => {
    if (apiAvailable) fetchCustomBuildOrders();
  }, [apiAvailable]);

  const handleCreateSubmit = async () => {
    setFormError('');
    setFormSuccess('');
    if (!formGod || !formStrategy) {
      setFormError('Debes elegir un dios y una estrategia.');
      return;
    }

    const ages: Record<string, string[]> = {};
    for (const age of AGES) {
      const text = formAges[age]?.trim();
      if (text) {
        ages[age] = text.split('\n').map(s => s.trim()).filter(Boolean);
      }
    }

    if (Object.keys(ages).length === 0) {
      setFormError('Debes agregar pasos en al menos una edad.');
      return;
    }

    const notes = formNotes.trim()
      ? formNotes.split('\n').map(s => s.trim()).filter(Boolean)
      : [];

    try {
      const res = await fetch(`${API_URL}/build-orders/custom`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ god: formGod, strategy: formStrategy, ages, notes, strongVs: formStrongVs, weakVs: formWeakVs }),
      });
      if (!res.ok) {
        const err = await res.json();
        setFormError(err.error || 'Error al crear la build order.');
        return;
      }
      setFormSuccess('¡Build order creada exitosamente!');
      setFormGod('');
      setFormStrategy('');
      setFormAges({ Archaic: '', Classical: '', Heroic: '', Mythic: '' });
      setFormNotes('');
      setFormStrongVs([]);
      setFormWeakVs([]);
      fetchCustomBuildOrders();
    } catch {
      setFormError('No se pudo conectar con el servidor.');
    }
  };

  const handleDeleteCustom = async (id: number) => {
    await fetch(`${API_URL}/build-orders/custom/${id}`, { method: 'DELETE' });
    fetchCustomBuildOrders();
  };

  const openOverlay = (buildData: any) => {
    ipcRenderer.send('open-overlay', buildData);
  };

  const localBuild = selectedGod ? localGods[selectedGod] : null;
  const allGodNames = Object.values(gods).flat();

  // Filter by civ
  const filteredGods = selectedCiv
    ? gods[selectedCiv] || []
    : allGodNames;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.headerWrap}>
        <div style={styles.headerOrnament}>✦ ─── ⚔ ─── ✦</div>
        <h1 style={styles.title}>
          <span style={styles.titleIcon}>🏛️</span>
          Age of Mythology
        </h1>
        <p style={styles.subtitle}>Órdenes de Construcción</p>
        <div style={styles.headerOrnament}>✦ ─── ☽ ─── ✦</div>
      </div>

      {/* Source toggle */}
      {apiAvailable && (
        <div style={styles.sourceToggle}>
          <button
            onClick={() => setSource('api')}
            style={source === 'api' ? styles.activeBtn : styles.inactiveBtn}
          >
            ⚡ Oráculo en línea
          </button>
          <button
            onClick={() => setSource('local')}
            style={source === 'local' ? styles.activeBtn : styles.inactiveBtn}
          >
            📜 Pergaminos locales
          </button>
        </div>
      )}

      {/* Civ filter */}
      <div style={styles.filters}>
        <div style={styles.selectWrap}>
          <span style={styles.selectIcon}>🏰</span>
          <select
            value={selectedCiv}
            onChange={e => { setSelectedCiv(e.target.value); setSelectedGod(''); }}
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
            onChange={e => setSelectedGod(e.target.value)}
            style={styles.select}
          >
            <option value="">Elige tu deidad</option>
            {filteredGods.map(god => (
              <option key={god} value={god}>{god}</option>
            ))}
          </select>
        </div>
      </div>

      {loading && <p style={styles.loading}>⏳ Consultando los antiguos pergaminos...</p>}

      {/* API Build Orders */}
      {source === 'api' && !loading && apiBuildOrders.length > 0 && (
        <div>
          {apiBuildOrders.map((bo, idx) => (
            <div key={idx} style={styles.card}>
              <div style={styles.cardHeader}>
                <h2 style={styles.cardTitle}>⚔ {bo.buildName || bo.title}</h2>
                {bo.author && <span style={styles.author}>escrito por {bo.author}</span>}
                <button
                  onClick={() => openOverlay(bo)}
                  style={{ ...styles.overlayBtn, marginLeft: 'auto' }}
                  title="Abrir overlay mientras jugás"
                >
                  🎮 Overlay
                </button>
              </div>

              {bo.sections.map((section, si) => (
                <div key={si} style={styles.section}>
                  <h3 style={styles.age}>
                    {section.age === 'Archaic Age' ? '🏺' :
                     section.age === 'Classical Age' ? '⚔️' :
                     section.age === 'Heroic Age' ? '🛡️' :
                     section.age === 'Mythic Age' ? '👑' : '🔱'} {section.age}
                  </h3>
                  <div style={styles.stepsGrid}>
                    <div style={styles.stepHeader}>
                      <span>🍖</span><span>🪵</span><span>🪙</span><span>⚡</span>
                      <span style={{ fontFamily: "'Cinzel', serif" }}>Decreto</span>
                    </div>
                    {section.steps.map((step, sti) => (
                      <div key={sti} style={styles.stepRow}>
                        <span style={styles.resNum}>{step.villagers.food}</span>
                        <span style={styles.resNum}>{step.villagers.wood}</span>
                        <span style={styles.resNum}>{step.villagers.gold}</span>
                        <span style={styles.resNum}>{step.villagers.favor}</span>
                        <span style={styles.stepText}>
                          {step.instruction || ''}
                          {step.note ? <em style={styles.note}> — {step.note}</em> : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {bo.youtubeUrl && (
                <div style={styles.youtube}>
                  <iframe
                    src={bo.youtubeUrl}
                    width="100%"
                    height="300"
                    style={{ border: '2px solid #8b5a2b', borderRadius: 8 }}
                    allowFullScreen
                  />
                </div>
              )}
            </div>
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
              <h3 style={styles.age}>
                {age === 'Archaic' ? '🏺' :
                 age === 'Classical' ? '⚔️' :
                 age === 'Heroic' ? '🛡️' :
                 age === 'Mythic' ? '👑' : '🔱'} {age}
              </h3>
              <ol style={styles.ol}>
                {steps.map((step, i) => (
                  <li key={i} style={styles.li}>{step}</li>
                ))}
              </ol>
            </div>
          ))}

          {localBuild.notes.length > 0 && (
            <div style={styles.notesBox}>
              <h3 style={styles.age}>📖 Notas del Sabio</h3>
              <ul>
                {localBuild.notes.map((note, i) => (
                  <li key={i} style={styles.li}>{note}</li>
                ))}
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
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>📝 Nueva Build Order</h2>

          {formError && <p style={{ color: '#e74c3c', margin: '8px 0' }}>{formError}</p>}
          {formSuccess && <p style={{ color: '#2ecc71', margin: '8px 0' }}>{formSuccess}</p>}

          <div style={styles.formGroup}>
            <label style={styles.formLabel}>⚜️ Dios</label>
            <select value={formGod} onChange={e => setFormGod(e.target.value)} style={styles.select}>
              <option value="">Elige un dios</option>
              {Object.values(gods).flat().map(g => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.formLabel}>📋 Estrategia</label>
            <input
              value={formStrategy}
              onChange={e => setFormStrategy(e.target.value)}
              placeholder="Ej: Rush de caballería, Boom económico..."
              style={styles.formInput}
            />
          </div>

          {AGES.map(age => (
            <div key={age} style={styles.formGroup}>
              <label style={styles.formLabel}>
                {age === 'Archaic' ? '🏺' : age === 'Classical' ? '⚔️' : age === 'Heroic' ? '🛡️' : '👑'} {age} (un paso por línea)
              </label>
              <textarea
                value={formAges[age]}
                onChange={e => setFormAges({ ...formAges, [age]: e.target.value })}
                rows={3}
                placeholder={`Pasos para ${age}...`}
                style={styles.formTextarea}
              />
            </div>
          ))}

          <div style={styles.formGroup}>
            <label style={styles.formLabel}>📖 Notas (una por línea)</label>
            <textarea
              value={formNotes}
              onChange={e => setFormNotes(e.target.value)}
              rows={3}
              placeholder="Notas adicionales..."
              style={styles.formTextarea}
            />
          </div>

          {/* Matchup tags */}
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>💪 Fuerte contra (clic para seleccionar)</label>
            <div style={styles.tagPicker}>
              {Object.values(gods).flat().map(g => (
                <span
                  key={g}
                  onClick={() => setFormStrongVs(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g])}
                  style={formStrongVs.includes(g) ? styles.tagStrongActive : styles.tagPickerItem}
                >
                  {g}
                </span>
              ))}
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.formLabel}>⚠️ Débil contra (clic para seleccionar)</label>
            <div style={styles.tagPicker}>
              {Object.values(gods).flat().map(g => (
                <span
                  key={g}
                  onClick={() => setFormWeakVs(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g])}
                  style={formWeakVs.includes(g) ? styles.tagWeakActive : styles.tagPickerItem}
                >
                  {g}
                </span>
              ))}
            </div>
          </div>

          <button onClick={handleCreateSubmit} style={styles.activeBtn}>
            ⚔ Forjar Build Order
          </button>
        </div>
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

              {/* Matchup tags */}
              {(bo as any).strongVs?.length > 0 && (
                <div style={styles.matchupRow}>
                  <span style={styles.matchupLabel}>💪 Fuerte vs:</span>
                  {(bo as any).strongVs.map((g: string, i: number) => (
                    <span key={i} style={styles.tagStrong}>{g}</span>
                  ))}
                </div>
              )}
              {(bo as any).weakVs?.length > 0 && (
                <div style={styles.matchupRow}>
                  <span style={styles.matchupLabel}>⚠️ Débil vs:</span>
                  {(bo as any).weakVs.map((g: string, i: number) => (
                    <span key={i} style={styles.tagWeak}>{g}</span>
                  ))}
                </div>
              )}

              {Object.entries(bo.ages).map(([age, steps]) => (
                <div key={age} style={styles.section}>
                  <h3 style={styles.age}>
                    {age === 'Archaic' ? '🏺' : age === 'Classical' ? '⚔️' : age === 'Heroic' ? '🛡️' : age === 'Mythic' ? '👑' : '🔱'} {age}
                  </h3>
                  <ol style={styles.ol}>
                    {steps.map((step, i) => (
                      <li key={i} style={styles.li}>{step}</li>
                    ))}
                  </ol>
                </div>
              ))}

              {bo.notes.length > 0 && (
                <div style={styles.notesBox}>
                  <h3 style={styles.age}>📖 Notas del Sabio</h3>
                  <ul>
                    {bo.notes.map((note, i) => (
                      <li key={i} style={styles.li}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div style={styles.footer}>
        <div style={styles.headerOrnament}>✦ ─── ☽ ─── ✦</div>
        <p style={styles.footerText}>Forjado por los dioses del Olimpo</p>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    fontFamily: "'Crimson Text', Georgia, serif",
    padding: '24px 24px 12px',
    maxWidth: 920,
    margin: '0 auto',
    background: 'linear-gradient(180deg, #1a1207 0%, #211a0e 50%, #1a1207 100%)',
    color: '#d4c5a0',
    minHeight: '100vh',
  },
  headerWrap: {
    textAlign: 'center' as const,
    marginBottom: 28,
    paddingBottom: 8,
  },
  headerOrnament: {
    color: '#8b6914',
    fontSize: 14,
    letterSpacing: 6,
    fontFamily: "'Cinzel', serif",
    margin: '4px 0',
    opacity: 0.7,
  },
  title: {
    fontFamily: "'Cinzel Decorative', 'Cinzel', serif",
    fontSize: 36,
    fontWeight: 900,
    color: '#f0d060',
    textShadow: '0 0 20px rgba(240, 208, 96, 0.3), 0 2px 4px rgba(0,0,0,0.5)',
    marginBottom: 2,
    letterSpacing: 2,
  },
  titleIcon: {
    fontSize: 32,
    marginRight: 10,
  },
  subtitle: {
    fontFamily: "'Cinzel', serif",
    fontSize: 16,
    color: '#b8960b',
    letterSpacing: 4,
    textTransform: 'uppercase' as const,
    fontWeight: 600,
    margin: '4px 0 6px',
  },
  sourceToggle: {
    display: 'flex',
    gap: 12,
    marginBottom: 20,
    justifyContent: 'center',
  },
  activeBtn: {
    padding: '10px 22px',
    background: 'linear-gradient(135deg, #8b6914 0%, #b8860b 50%, #d4a017 100%)',
    color: '#1a1207',
    border: '2px solid #d4a017',
    borderRadius: 4,
    cursor: 'pointer',
    fontWeight: 700,
    fontFamily: "'Cinzel', serif",
    fontSize: 13,
    letterSpacing: 1,
    textTransform: 'uppercase' as const,
    boxShadow: '0 0 12px rgba(184, 134, 11, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
  },
  inactiveBtn: {
    padding: '10px 22px',
    background: 'rgba(26, 18, 7, 0.8)',
    color: '#a08a5c',
    border: '2px solid #4a3a1f',
    borderRadius: 4,
    cursor: 'pointer',
    fontFamily: "'Cinzel', serif",
    fontSize: 13,
    letterSpacing: 1,
    textTransform: 'uppercase' as const,
    transition: 'all 0.3s',
  },
  filters: {
    display: 'flex',
    gap: 16,
    marginBottom: 24,
    justifyContent: 'center',
    flexWrap: 'wrap' as const,
  },
  selectWrap: {
    position: 'relative' as const,
    display: 'flex',
    alignItems: 'center',
  },
  selectIcon: {
    position: 'absolute' as const,
    left: 12,
    fontSize: 16,
    pointerEvents: 'none' as const,
    zIndex: 1,
  },
  select: {
    fontSize: 14,
    padding: '10px 16px 10px 38px',
    background: 'rgba(26, 18, 7, 0.9)',
    color: '#d4c5a0',
    border: '2px solid #4a3a1f',
    borderRadius: 4,
    outline: 'none',
    fontFamily: "'Crimson Text', Georgia, serif",
    cursor: 'pointer',
    minWidth: 220,
    appearance: 'auto' as const,
  },
  loading: {
    color: '#b8960b',
    fontStyle: 'italic',
    textAlign: 'center' as const,
    fontFamily: "'Crimson Text', serif",
    fontSize: 18,
    padding: 20,
  },
  card: {
    background: 'linear-gradient(135deg, rgba(30, 22, 10, 0.95) 0%, rgba(38, 28, 14, 0.95) 100%)',
    border: '2px solid #4a3a1f',
    borderRadius: 6,
    padding: 24,
    marginBottom: 24,
    boxShadow: '0 4px 20px rgba(0,0,0,0.4), inset 0 1px 0 rgba(184, 134, 11, 0.1)',
    position: 'relative' as const,
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 14,
    marginBottom: 16,
    borderBottom: '2px solid #3a2a14',
    paddingBottom: 12,
  },
  cardTitle: {
    fontFamily: "'Cinzel', serif",
    fontSize: 22,
    fontWeight: 700,
    color: '#f0d060',
    margin: 0,
    textShadow: '0 1px 3px rgba(0,0,0,0.5)',
  },
  author: {
    color: '#8a7a54',
    fontSize: 14,
    fontStyle: 'italic',
    fontFamily: "'Crimson Text', serif",
  },
  strategyText: {
    fontSize: 16,
    color: '#d4c5a0',
    marginBottom: 12,
    fontFamily: "'Crimson Text', serif",
  },
  section: {
    marginBottom: 20,
  },
  age: {
    fontFamily: "'Cinzel', serif",
    fontSize: 15,
    fontWeight: 700,
    color: '#d4a017',
    textTransform: 'uppercase' as const,
    letterSpacing: 3,
    margin: '16px 0 10px',
    textShadow: '0 0 8px rgba(212, 160, 23, 0.2)',
  },
  stepsGrid: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 3,
  },
  stepHeader: {
    display: 'grid',
    gridTemplateColumns: '44px 44px 44px 44px 1fr',
    gap: 8,
    padding: '8px 12px',
    fontSize: 14,
    color: '#8a7a54',
    borderBottom: '1px solid #3a2a14',
    fontFamily: "'Cinzel', serif",
    fontWeight: 600,
  },
  stepRow: {
    display: 'grid',
    gridTemplateColumns: '44px 44px 44px 44px 1fr',
    gap: 8,
    padding: '9px 12px',
    background: 'rgba(26, 18, 7, 0.6)',
    borderRadius: 4,
    borderLeft: '3px solid transparent',
    transition: 'border-color 0.2s',
  },
  resNum: {
    fontWeight: 700,
    color: '#e8b830',
    textAlign: 'center' as const,
    fontFamily: "'Cinzel', serif",
    fontSize: 14,
  },
  stepText: {
    color: '#d4c5a0',
    fontSize: 14,
    fontFamily: "'Crimson Text', serif",
    lineHeight: 1.5,
  },
  note: {
    color: '#8a7a54',
    fontSize: 13,
  },
  youtube: {
    marginTop: 18,
    borderTop: '2px solid #3a2a14',
    paddingTop: 14,
  },
  empty: {
    color: '#8a7a54',
    fontStyle: 'italic',
    textAlign: 'center' as const,
    fontSize: 17,
    padding: 24,
    fontFamily: "'Crimson Text', serif",
  },
  ol: {
    paddingLeft: 24,
    listStyleType: 'none' as const,
    counterReset: 'step-counter',
  },
  li: {
    marginBottom: 6,
    lineHeight: 1.6,
    fontSize: 15,
    color: '#d4c5a0',
    paddingLeft: 4,
    borderLeft: '2px solid #3a2a14',
    marginLeft: 0,
    paddingBottom: 2,
    paddingTop: 2,
    paddingRight: 0,
  },
  notesBox: {
    marginTop: 16,
    padding: 16,
    background: 'rgba(139, 90, 43, 0.08)',
    borderRadius: 6,
    border: '1px dashed #4a3a1f',
  },
  footer: {
    textAlign: 'center' as const,
    paddingTop: 20,
    marginTop: 12,
  },
  footerText: {
    fontFamily: "'Cinzel', serif",
    fontSize: 12,
    color: '#5a4a2a',
    letterSpacing: 3,
    textTransform: 'uppercase' as const,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    display: 'block',
    fontFamily: "'Cinzel', serif",
    fontSize: 14,
    fontWeight: 700,
    color: '#d4a017',
    marginBottom: 6,
    letterSpacing: 1,
  },
  formInput: {
    width: '100%',
    padding: '10px 14px',
    fontSize: 14,
    fontFamily: "'Crimson Text', Georgia, serif",
    background: 'rgba(26, 18, 7, 0.9)',
    color: '#d4c5a0',
    border: '2px solid #4a3a1f',
    borderRadius: 4,
    outline: 'none',
    boxSizing: 'border-box' as const,
  },
  formTextarea: {
    width: '100%',
    padding: '10px 14px',
    fontSize: 14,
    fontFamily: "'Crimson Text', Georgia, serif",
    background: 'rgba(26, 18, 7, 0.9)',
    color: '#d4c5a0',
    border: '2px solid #4a3a1f',
    borderRadius: 4,
    outline: 'none',
    resize: 'vertical' as const,
    boxSizing: 'border-box' as const,
  },
  overlayBtn: {
    padding: '6px 14px',
    background: 'linear-gradient(135deg, #1a4a1a 0%, #2a6a2a 100%)',
    color: '#a0e0a0',
    border: '2px solid #3a7a3a',
    borderRadius: 4,
    cursor: 'pointer',
    fontFamily: "'Cinzel', serif",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 1,
    textTransform: 'uppercase' as const,
    transition: 'all 0.2s',
  },
  matchupRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap' as const,
    marginBottom: 8,
    padding: '6px 0',
  },
  matchupLabel: {
    fontFamily: "'Cinzel', serif",
    fontSize: 12,
    fontWeight: 700,
    color: '#8a7a54',
    letterSpacing: 1,
  },
  tagStrong: {
    padding: '3px 10px',
    background: 'rgba(46, 204, 113, 0.15)',
    color: '#2ecc71',
    border: '1px solid rgba(46, 204, 113, 0.3)',
    borderRadius: 12,
    fontSize: 12,
    fontFamily: "'Cinzel', serif",
    fontWeight: 600,
  },
  tagWeak: {
    padding: '3px 10px',
    background: 'rgba(231, 76, 60, 0.15)',
    color: '#e74c3c',
    border: '1px solid rgba(231, 76, 60, 0.3)',
    borderRadius: 12,
    fontSize: 12,
    fontFamily: "'Cinzel', serif",
    fontWeight: 600,
  },
  tagPicker: {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: 6,
  },
  tagPickerItem: {
    padding: '4px 10px',
    background: 'rgba(26, 18, 7, 0.8)',
    color: '#8a7a54',
    border: '1px solid #3a2a14',
    borderRadius: 12,
    fontSize: 12,
    fontFamily: "'Cinzel', serif",
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  tagStrongActive: {
    padding: '4px 10px',
    background: 'rgba(46, 204, 113, 0.2)',
    color: '#2ecc71',
    border: '1px solid rgba(46, 204, 113, 0.5)',
    borderRadius: 12,
    fontSize: 12,
    fontFamily: "'Cinzel', serif",
    cursor: 'pointer',
    fontWeight: 700,
  },
  tagWeakActive: {
    padding: '4px 10px',
    background: 'rgba(231, 76, 60, 0.2)',
    color: '#e74c3c',
    border: '1px solid rgba(231, 76, 60, 0.5)',
    borderRadius: 12,
    fontSize: 12,
    fontFamily: "'Cinzel', serif",
    cursor: 'pointer',
    fontWeight: 700,
  },
};

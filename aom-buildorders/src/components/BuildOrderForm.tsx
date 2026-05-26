import React, { useState } from 'react';
import styles from '../styles';
import { GodsMap, AGES } from '../types';
import { createCustomBuildOrder } from '../api';

interface BuildOrderFormProps {
  gods: GodsMap;
  onSuccess: () => void;
}

export function BuildOrderForm({ gods, onSuccess }: BuildOrderFormProps) {
  const [formGod, setFormGod] = useState('');
  const [formStrategy, setFormStrategy] = useState('');
  const [formAges, setFormAges] = useState<Record<string, string>>({ Archaic: '', Classical: '', Heroic: '', Mythic: '' });
  const [formNotes, setFormNotes] = useState('');
  const [formStrongVs, setFormStrongVs] = useState<string[]>([]);
  const [formWeakVs, setFormWeakVs] = useState<string[]>([]);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const AGE_ICONS: Record<string, string> = { Archaic: '🏺', Classical: '⚔️', Heroic: '🛡️', Mythic: '👑' };

  const handleSubmit = async () => {
    setFormError('');
    setFormSuccess('');
    if (!formGod || !formStrategy) {
      setFormError('Debes elegir un dios y una estrategia.');
      return;
    }

    const ages: Record<string, string[]> = {};
    for (const age of AGES) {
      const text = formAges[age]?.trim();
      if (text) ages[age] = text.split('\n').map(s => s.trim()).filter(Boolean);
    }

    if (Object.keys(ages).length === 0) {
      setFormError('Debes agregar pasos en al menos una edad.');
      return;
    }

    const notes = formNotes.trim()
      ? formNotes.split('\n').map(s => s.trim()).filter(Boolean)
      : [];

    try {
      await createCustomBuildOrder({ god: formGod, strategy: formStrategy, ages, notes, strongVs: formStrongVs, weakVs: formWeakVs });
      setFormSuccess('¡Build order creada exitosamente!');
      setFormGod('');
      setFormStrategy('');
      setFormAges({ Archaic: '', Classical: '', Heroic: '', Mythic: '' });
      setFormNotes('');
      setFormStrongVs([]);
      setFormWeakVs([]);
      onSuccess();
    } catch (err: any) {
      setFormError(err.message || 'No se pudo conectar con el servidor.');
    }
  };

  const allGods = Object.values(gods).flat();

  const toggleGod = (list: string[], god: string) =>
    list.includes(god) ? list.filter(x => x !== god) : [...list, god];

  return (
    <div style={styles.card}>
      <h2 style={styles.cardTitle}>📝 Nueva Build Order</h2>

      {formError && <p style={{ color: '#e74c3c', margin: '8px 0' }}>{formError}</p>}
      {formSuccess && <p style={{ color: '#2ecc71', margin: '8px 0' }}>{formSuccess}</p>}

      <div style={styles.formGroup}>
        <label style={styles.formLabel}>⚜️ Dios</label>
        <select value={formGod} onChange={e => setFormGod(e.target.value)} style={styles.select}>
          <option value="">Elige un dios</option>
          {allGods.map(g => <option key={g} value={g}>{g}</option>)}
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
          <label style={styles.formLabel}>{AGE_ICONS[age]} {age} (un paso por línea)</label>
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

      <div style={styles.formGroup}>
        <label style={styles.formLabel}>💪 Fuerte contra (clic para seleccionar)</label>
        <div style={styles.tagPicker}>
          {allGods.map(g => (
            <span
              key={g}
              onClick={() => setFormStrongVs(prev => toggleGod(prev, g))}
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
          {allGods.map(g => (
            <span
              key={g}
              onClick={() => setFormWeakVs(prev => toggleGod(prev, g))}
              style={formWeakVs.includes(g) ? styles.tagWeakActive : styles.tagPickerItem}
            >
              {g}
            </span>
          ))}
        </div>
      </div>

      <button onClick={handleSubmit} style={styles.activeBtn}>
        ⚔ Forjar Build Order
      </button>
    </div>
  );
}

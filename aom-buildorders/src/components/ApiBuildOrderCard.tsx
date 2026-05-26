import React from 'react';
import styles from '../styles';
import { ApiBuildOrder } from '../types';

const AGE_ICONS: Record<string, string> = {
  'Archaic Age': '🏺',
  'Classical Age': '⚔️',
  'Heroic Age': '🛡️',
  'Mythic Age': '👑',
};

interface ApiBuildOrderCardProps {
  buildOrder: ApiBuildOrder;
  onOpenOverlay: (data: ApiBuildOrder) => void;
}

export function ApiBuildOrderCard({ buildOrder: bo, onOpenOverlay }: ApiBuildOrderCardProps) {
  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        <h2 style={styles.cardTitle}>⚔ {bo.buildName || bo.title}</h2>
        {bo.author && <span style={styles.author}>escrito por {bo.author}</span>}
        <button
          onClick={() => onOpenOverlay(bo)}
          style={{ ...styles.overlayBtn, marginLeft: 'auto' }}
          title="Abrir overlay mientras jugás"
        >
          🎮 Overlay
        </button>
      </div>

      {bo.sections.map((section, si) => (
        <div key={si} style={styles.section}>
          <h3 style={styles.age}>
            {AGE_ICONS[section.age] ?? '🔱'} {section.age}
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
  );
}

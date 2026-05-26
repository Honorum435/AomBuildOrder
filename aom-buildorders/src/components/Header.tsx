import React from 'react';
import styles from '../styles';

export function Header() {
  return (
    <div style={styles.headerWrap}>
      <div style={styles.headerOrnament}>✦ ─── ⚔ ─── ✦</div>
      <h1 style={styles.title}>
        <span style={styles.titleIcon}>🏛️</span>
        Age of Mythology
      </h1>
      <p style={styles.subtitle}>Órdenes de Construcción</p>
      <div style={styles.headerOrnament}>✦ ─── ☽ ─── ✦</div>
    </div>
  );
}

export function Footer() {
  return (
    <div style={styles.footer}>
      <div style={styles.headerOrnament}>✦ ─── ☽ ─── ✦</div>
      <p style={styles.footerText}>Forjado por los dioses del Olimpo</p>
    </div>
  );
}

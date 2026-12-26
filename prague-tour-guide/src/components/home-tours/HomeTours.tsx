'use client';

import React from 'react';
import { Buehne } from './Buehne';
import { Grossformat } from './Grossformat';
import { Leporello } from './Leporello';
import { Salon } from './Salon';
import '../../styles/home-tours.css';

// Gui variation switch: remove with the unused versions once one is picked.
const SET = 'touren';
const VARIANTS: Record<string, React.ComponentType<React.HTMLAttributes<HTMLElement>>> = {
  leporello: Leporello,
  buehne: Buehne,
  salon: Salon,
  grossformat: Grossformat,
};
const read = () => {
  try {
    return localStorage.getItem(`gui:variation:${SET}`) || 'original';
  } catch {
    return 'original';
  }
};
const subscribe = (onChange: () => void) => {
  window.addEventListener('gui:variation', onChange);
  return () => window.removeEventListener('gui:variation', onChange);
};

export function HomeTours({ original }: { original: React.ReactNode }) {
  const variant = React.useSyncExternalStore(subscribe, read, () => 'original');
  const Version = VARIANTS[variant];
  if (!Version) return <>{original}</>;
  return <Version {...{ 'data-gui-variation': SET, 'data-gui-variant': variant }} />;
}

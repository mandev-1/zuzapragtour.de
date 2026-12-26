'use client';

import React from 'react';
import {
  parseAbToursParam,
  readAbToursRenderVariant,
  syncAbToursAttribute,
  type AbToursVariant,
} from '../../config/abTours';
import { CONSENT_CHANGED } from '../../utils/consent';
import { Buehne } from './Buehne';
import { Leporello } from './Leporello';
import '../../styles/home-tours.css';

// Live A/B test (src/config/abTours.ts):
//   a = leporello, b = buehne (default for crawlers / no-JS).
// Gui variation switch (`gui:variation:touren`) still overrides locally for previews.
const SET = 'touren';
const readGuiOverride = (): string | null => {
  try {
    return localStorage.getItem(`gui:variation:${SET}`);
  } catch {
    return null;
  }
};
const subscribeGui = (onChange: () => void) => {
  window.addEventListener('gui:variation', onChange);
  return () => window.removeEventListener('gui:variation', onChange);
};

export function HomeTours({ original }: { original: React.ReactNode }) {
  const guiOverride = React.useSyncExternalStore(subscribeGui, readGuiOverride, () => null);
  const [mounted, setMounted] = React.useState(false);
  const [abVariant, setAbVariant] = React.useState<AbToursVariant>('b');
  const [forcedParam, setForcedParam] = React.useState<AbToursVariant | null>(null);

  React.useEffect(() => {
    const update = () => {
      syncAbToursAttribute();
      setAbVariant(readAbToursRenderVariant());
    };
    update();
    setForcedParam(parseAbToursParam(new URLSearchParams(window.location.search).get('ab')));
    setMounted(true);
    window.addEventListener(CONSENT_CHANGED, update);
    return () => window.removeEventListener(CONSENT_CHANGED, update);
  }, []);

  // Before hydration: both panels exist so React matches the static HTML 100%,
  // while CSS driven by edge-injected <html data-ab-tours> displays only the
  // assigned variant from the very first paint (no flicker, lazy images skipped).
  if (!mounted) {
    return (
      <div id="tours" data-track-section="tours">
        <div className="ab-tours-panel" data-ab-panel="a">
          <Leporello data-gui-variation={SET} data-gui-variant="leporello" />
        </div>
        <div className="ab-tours-panel" data-ab-panel="b">
          <Buehne data-gui-variation={SET} data-gui-variant="buehne" />
        </div>
      </div>
    );
  }

  if (!forcedParam && guiOverride === 'original') return <>{original}</>;

  const active: AbToursVariant = forcedParam
    ? forcedParam
    : guiOverride === 'leporello'
      ? 'a'
      : guiOverride === 'buehne'
        ? 'b'
        : abVariant;

  return (
    <div id="tours" data-track-section="tours">
      {active === 'a' ? (
        <Leporello data-gui-variation={SET} data-gui-variant="leporello" />
      ) : (
        <Buehne data-gui-variation={SET} data-gui-variant="buehne" />
      )}
    </div>
  );
}

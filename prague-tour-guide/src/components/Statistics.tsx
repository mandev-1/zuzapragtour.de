'use client';

import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { optedOut, prepareStatistics, setOptOut } from '../utils/statistics';
import AbHeroTracker from './AbHeroTracker';
import AbToursTracker from './AbToursTracker';
import AnalyticsTracker from './AnalyticsTracker';

/** Mounts the trackers once refusals and `?track=off` have been read. */
export default function Statistics() {
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => {
    prepareStatistics();
    setReady(true);
  }, []);
  return ready ? <><AbHeroTracker /><AbToursTracker /><AnalyticsTracker /></> : null;
}

/** Privacy page: switch the statistics off (or on again) in this browser. */
export function StatisticsSwitch() {
  const { language } = useLanguage();
  const de = language === 'de';
  const [off, setOff] = React.useState(false);
  React.useEffect(() => {
    prepareStatistics();
    setOff(optedOut());
  }, []);
  const toggle = () => {
    setOptOut(!off);
    setOff(optedOut());
  };
  return (
    <div data-no-track>
      <p role="status" className="mb-3 font-hanken font-semibold text-ink">
        {off
          ? de ? 'In diesem Browser ist die Statistik ausgeschaltet.' : 'Statistics are off in this browser.'
          : de ? 'In diesem Browser ist die Statistik eingeschaltet.' : 'Statistics are on in this browser.'}
      </p>
      <button type="button" onClick={toggle} className="rounded-md bg-burgundy px-5 py-3 font-hanken font-semibold text-white">
        {off
          ? de ? 'Statistik wieder einschalten' : 'Switch statistics on again'
          : de ? 'Statistik ausschalten' : 'Switch statistics off'}
      </button>
    </div>
  );
}

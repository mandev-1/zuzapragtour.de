/**
 * Asking the calendar (plan.ts). The site is a static export, so the browser
 * decides, never the build: on the server and while hydrating nothing is on.
 */
import React from 'react';
import { PLAN } from './plan';
import { phaseOn, pragueDay } from './schedule';

export type PlanName = keyof typeof PLAN;
export type PhaseOf<N extends PlanName> = keyof (typeof PLAN)[N]['phases'] & string;

const KEY = 'zpt.date';

/** Today, or the day asked for with `?datum=2027-12-01` (for this browser tab; `?datum=heute` ends it). */
function today(): string {
  try {
    const asked = new URLSearchParams(window.location.search).get('datum');
    if (asked) sessionStorage.setItem(KEY, asked);
    const day = sessionStorage.getItem(KEY);
    if (day && /^\d{4}-\d\d-\d\d$/.test(day)) return day;
  } catch { /* storage blocked */ }
  return pragueDay(new Date());
}

/** The running phase, or null. In the browser only. */
export const phaseOf = <N extends PlanName>(name: N) => phaseOn(PLAN[name].phases, today()) as PhaseOf<N> | null;
export const isOn = (name: PlanName) => phaseOf(name) !== null;

/** A tab left open asks again when the guest returns to it. */
export function onReturn(update: () => void) {
  document.addEventListener('visibilitychange', update);
  return () => document.removeEventListener('visibilitychange', update);
}

/** The running phase in a component, or null. */
export const usePlan = <N extends PlanName>(name: N): PhaseOf<N> | null =>
  React.useSyncExternalStore(onReturn, () => phaseOf(name), () => null);

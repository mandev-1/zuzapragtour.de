import type { Plan } from './schedule';

/**
 * The website's calendar: what shows when. This is the only place with dates.
 *
 * `about` is for the owner (Czech, printed by `npm run plan`).
 * Every entry has one or more phases [first day, last day], both included, in
 * Prague time. A date is one of:
 *   '11-01'       every year
 *   '2027-01-06'  once
 *   'advent-1'    every year, days from the first Sunday of Advent
 *   'easter-14'   every year, days from Easter Sunday
 * A phase may run over New Year.
 *
 * In a component: `const market = usePlan('christmasMarket')` gives the phase
 * running today or null. See any day on the page with `?datum=2027-12-01`,
 * in the terminal with `npm run plan`.
 */
export const PLAN = {
  christmasMarket: {
    about: 'Prohlídka s trhem na Staroměstském náměstí: vedle článků a v úvodu hlavní stránky. Trh končí 6. ledna, nabídka o den dřív.',
    phases: {
      early: ['09-23', '10-31'], // from the first day of autumn beside the articles, not yet in the hero
      soon: ['11-01', 'advent-2'],
      open: ['advent-1', '12-26'],
      last: ['12-27', '01-05'],
    },
  },
  winter: {
    about: 'Sníh, svařák a zimní fotky. Zbytek roku je léto.',
    phases: { on: ['12-01', '02-29'] },
  },
  christmas: {
    about: 'Santova čepice a vánoční strom u prohlídek.',
    phases: { on: ['12-01', '01-05'] },
  },
  winterHomepage: {
    about: 'Všichni vidí zimní úvodní stránku, oba A/B testy stojí.',
    phases: { on: ['2026-12-28', '2027-01-06'] },
  },
} as const satisfies Plan;

/**
 * Night in Prague: from sunset to sunrise, whatever time zone the guest is in.
 * Sunrise equation, accurate to a few minutes.
 *
 * Must stay self-contained (no imports, no outer names): ReviewDesktop puts
 * its source into an inline script that runs before the first paint.
 */
export function isPragueNight(now: number): boolean {
  const lat = 50.0875;
  const lon = 14.4213;
  const rad = Math.PI / 180;
  const day = now / 86400000 + 2440587.5 - 2451545;
  const noon = Math.round(day - 0.0009 + lon / 360) + 0.0009 - lon / 360;
  const m = (357.5291 + 0.98560028 * noon) * rad;
  const l = m + (1.9148 * Math.sin(m) + 0.02 * Math.sin(2 * m) + 282.9372) * rad;
  const transit = noon + 0.0053 * Math.sin(m) - 0.0069 * Math.sin(2 * l);
  const sinDec = Math.sin(l) * Math.sin(23.4397 * rad);
  const cosHour = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * sinDec) / (Math.cos(lat * rad) * Math.sqrt(1 - sinDec * sinDec));
  const half = Math.acos(cosHour) / rad / 360;
  return Math.abs(day - transit) > half;
}

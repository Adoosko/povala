// Deň hry: 1 = 29. 12. 2026, mení sa o polnoci slovenského času. Musí sedieť s game/content/days.js, stráži to scripts/check.mjs.
export const START = Date.UTC(2026, 11, 29);
const sunday = (y: number, m: number) => { const d = new Date(Date.UTC(y, m + 1, 0)); return Date.UTC(y, m, d.getUTCDate() - d.getUTCDay(), 1); };

export function today(now = Date.now()) {
  const y = new Date(now).getUTCFullYear(), summer = now >= sunday(y, 2) && now < sunday(y, 9);
  return Math.floor((now + (summer ? 2 : 1) * 36e5 - START) / 864e5) + 1;
}
/** Týždeň od pondelka, rovnaký ako v hre. */
export const weekOf = (day: number) => Math.floor(day / 7);

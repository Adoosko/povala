// Pravidlá prezývky. Používa ich server aj formulár v hre.
const BAD = ['kokot', 'kktko', 'kurv', 'chuj', 'curak', 'mrdk', 'mrdat', 'prdel', 'jebat', 'jebe', 'jebn', 'zjeb', 'vyjeb', 'dojeb', 'buzer', 'buzna', 'pico', 'hajzel', 'zmrd', 'debil', 'neger', 'negr', 'nigg', 'hitler', 'heil', 'nazi', 'fuck', 'pussy', 'porn', 'bitch', 'cunt', 'retard', 'rape'];
const START = ['pica', 'pici', 'kkt', 'admin', 'povala', 'babka'];
const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't' };

/** Vráti hlášku, prečo prezývka neprejde, alebo null. */
export function nickError(s: string): string | null {
  const len = [...s].length;
  if (len < 3) return 'Prezývka má mať aspoň 3 znaky.';
  if (len > 14) return 'Prezývka má mať najviac 14 znakov.';
  if (!/^[\p{Script=Latin}\d][\p{Script=Latin}\p{M}\d ._-]*[\p{Script=Latin}\p{M}\d.]$/u.test(s) || /  /.test(s)) return 'Použi len písmená, čísla, medzeru, bodku a pomlčku.';
  if (/^\d+$/.test(s)) return 'Pridaj aspoň jedno písmeno.';
  const flat = s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(), t = flat.replace(/[013457]/g, (c) => LEET[c]).replace(/[^a-z]/g, '');
  return BAD.some((w) => t.includes(w)) || START.some((w) => t.startsWith(w)) ? 'Túto prezývku nemôžeme použiť, skús inú.' : null;
}

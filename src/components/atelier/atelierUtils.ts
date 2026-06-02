export function scoreTone(n: number): { text: string; stroke: string } {
  if (n >= 8) return { text: 'text-success-500', stroke: '#4C8B3A' };
  if (n >= 6) return { text: 'text-saffron-600', stroke: '#C06E15' };
  return { text: 'text-dawn-500', stroke: '#D84A28' };
}

export function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

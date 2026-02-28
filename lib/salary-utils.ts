import type { SalaryEntry } from '@/types/salary';

export function formatEuro(amount: number): string {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calcPercentile(salaries: number[], value: number): number {
  if (salaries.length === 0) return 0;
  const sorted = [...salaries].sort((a, b) => a - b);
  const below = sorted.filter((s) => s < value).length;
  return Math.round((below / sorted.length) * 100);
}

export function calcMedian(salaries: number[]): number {
  if (salaries.length === 0) return 0;
  const sorted = [...salaries].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export function calcP25(salaries: number[]): number {
  if (salaries.length === 0) return 0;
  const sorted = [...salaries].sort((a, b) => a - b);
  const idx = Math.floor(sorted.length * 0.25);
  return sorted[idx];
}

export function calcP75(salaries: number[]): number {
  if (salaries.length === 0) return 0;
  const sorted = [...salaries].sort((a, b) => a - b);
  const idx = Math.floor(sorted.length * 0.75);
  return sorted[Math.min(idx, sorted.length - 1)];
}

export function buildSalaryBuckets(
  entries: SalaryEntry[]
): { label: string; count: number; range: [number, number] }[] {
  const buckets: { label: string; range: [number, number] }[] = [
    { label: '< €2k', range: [0, 2000] },
    { label: '€2k–3k', range: [2000, 3000] },
    { label: '€3k–4k', range: [3000, 4000] },
    { label: '€4k–5k', range: [4000, 5000] },
    { label: '€5k–6k', range: [5000, 6000] },
    { label: '€6k–8k', range: [6000, 8000] },
    { label: '€8k–10k', range: [8000, 10000] },
    { label: '> €10k', range: [10000, Infinity] },
  ];

  return buckets.map((b) => ({
    ...b,
    count: entries.filter(
      (e) =>
        e.gross_monthly_salary >= b.range[0] && e.gross_monthly_salary < b.range[1]
    ).length,
  }));
}

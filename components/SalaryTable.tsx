'use client';

import { useState } from 'react';
import type { SalaryEntry } from '@/types/salary';
import { formatEuro } from '@/lib/salary-utils';

interface Props {
  entries: SalaryEntry[];
}

type SortKey = keyof Pick<SalaryEntry, 'role' | 'sector' | 'city' | 'years_experience' | 'gross_monthly_salary' | 'contract_type' | 'created_at'>;

const COMPANY_THRESHOLD = 5;

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: 'created_at', label: 'Datum' },
  { key: 'role', label: 'Functie' },
  { key: 'sector', label: 'Sector' },
  { key: 'city', label: 'Stad' },
  { key: 'years_experience', label: 'Erv.' },
  { key: 'contract_type', label: 'Contract' },
  { key: 'gross_monthly_salary', label: 'Bruto/mnd' },
];

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function SalaryTable({ entries }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('created_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const companyCounts = entries.reduce((acc: Record<string, number>, e) => {
    const name = e.company_name?.trim();
    if (name) acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {});

  const visibleCompanyName = (entry: SalaryEntry): string | null => {
    const name = entry.company_name?.trim();
    if (!name) return null;
    return (companyCounts[name] ?? 0) >= COMPANY_THRESHOLD ? name : null;
  };

  const sorted = [...entries].sort((a, b) => {
    const va = a[sortKey] ?? '';
    const vb = b[sortKey] ?? '';
    const cmp = typeof va === 'number'
      ? va - (vb as number)
      : String(va).localeCompare(String(vb));
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const handleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
  };

  const arrow = (key: SortKey) => sortKey === key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '';

  if (entries.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-lg">Geen salarissen gevonden</p>
        <p className="text-sm mt-1">Pas de filters aan om meer resultaten te zien</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            {COLUMNS.map(({ key, label }) => (
              <th
                key={key}
                onClick={() => handleSort(key)}
                className="text-left py-3 px-4 font-medium text-gray-600 cursor-pointer hover:text-indigo-600 whitespace-nowrap select-none"
              >
                {label}{arrow(key)}
              </th>
            ))}
            <th className="text-left py-3 px-4 font-medium text-gray-600 whitespace-nowrap">Bedrijf</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {sorted.map((entry) => {
            const companyName = visibleCompanyName(entry);
            return (
              <tr key={entry.id} className="hover:bg-gray-50 transition-colors">
                <td className="py-3 px-4 text-gray-400 whitespace-nowrap text-xs">
                  {entry.created_at ? formatDate(entry.created_at) : '–'}
                </td>
                <td className="py-3 px-4 font-medium text-gray-900">{entry.role}</td>
                <td className="py-3 px-4 text-gray-600">{entry.sector}</td>
                <td className="py-3 px-4 text-gray-600">{entry.city}</td>
                <td className="py-3 px-4 text-gray-600">{entry.years_experience} jr</td>
                <td className="py-3 px-4">
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                    entry.contract_type === 'vast' ? 'bg-green-100 text-green-700' :
                    entry.contract_type === 'zzp' ? 'bg-purple-100 text-purple-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {entry.contract_type}
                  </span>
                </td>
                <td className="py-3 px-4 font-semibold text-indigo-600 whitespace-nowrap">
                  {formatEuro(entry.gross_monthly_salary)}
                </td>
                <td className="py-3 px-4 text-gray-600 whitespace-nowrap">
                  {companyName ?? (entry.company_name ? (
                    <span className="text-gray-300 text-xs" title="Wordt getoond bij ≥5 inzendingen">verborgen</span>
                  ) : '–')}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="text-xs text-gray-400 px-4 py-3 border-t border-gray-100">
        Bedrijfsnamen worden alleen getoond als er ≥{COMPANY_THRESHOLD} inzendingen zijn voor dat bedrijf.
      </p>
    </div>
  );
}

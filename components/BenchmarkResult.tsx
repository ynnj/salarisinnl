'use client';

import SalaryChart from '@/components/SalaryChart';
import { formatEuro } from '@/lib/salary-utils';
import type { SalaryEntry } from '@/types/salary';

interface Props {
  entries: SalaryEntry[];
  userSalary: number;
  percentile: number;
  median: number;
  p25: number;
  p75: number;
}

export default function BenchmarkResult({ entries, userSalary, percentile, median, p25, p75 }: Props) {
  const label =
    percentile >= 75
      ? 'Uitstekend salaris'
      : percentile >= 50
      ? 'Boven mediaan'
      : percentile >= 25
      ? 'Rond de mediaan'
      : 'Onder mediaan';

  const color =
    percentile >= 75
      ? 'text-green-600 bg-green-50 border-green-200'
      : percentile >= 50
      ? 'text-indigo-600 bg-indigo-50 border-indigo-200'
      : percentile >= 25
      ? 'text-yellow-700 bg-yellow-50 border-yellow-200'
      : 'text-red-600 bg-red-50 border-red-200';

  return (
    <div className="space-y-6">
      {/* Percentile badge */}
      <div className={`rounded-xl border p-6 text-center ${color}`}>
        <p className="text-4xl font-bold mb-1">{percentile}e percentiel</p>
        <p className="text-lg font-medium">{label}</p>
        <p className="text-sm mt-2 opacity-80">
          Jij verdient meer dan {percentile}% van vergelijkbare functies
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'P25', value: p25 },
          { label: 'Mediaan', value: median },
          { label: 'P75', value: p75 },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
            <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
            <p className="text-base font-bold text-gray-900">{stat.value > 0 ? formatEuro(stat.value) : '–'}</p>
          </div>
        ))}
      </div>

      {/* Your salary callout */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-indigo-100 flex items-center justify-between">
        <span className="text-gray-600 font-medium">Jouw salaris</span>
        <span className="text-xl font-bold text-indigo-600">{formatEuro(userSalary)}/mnd</span>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-900 mb-4">Salarisverdeling in jouw cohort</h3>
        <SalaryChart entries={entries} userSalary={userSalary} />
        <p className="text-xs text-gray-400 mt-2 text-center">
          Rode lijn = jouw salaris · Gebaseerd op {entries.length} vergelijkbare functies
        </p>
      </div>
    </div>
  );
}

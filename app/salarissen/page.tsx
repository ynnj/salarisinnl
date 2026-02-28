'use client';

import { useState, useEffect, useCallback } from 'react';
import SalaryChart from '@/components/SalaryChart';
import SalaryTable from '@/components/SalaryTable';
import { formatEuro, calcMedian, calcP25, calcP75 } from '@/lib/salary-utils';
import { SECTORS, CITIES, CONTRACT_TYPES } from '@/types/salary';
import type { SalaryEntry } from '@/types/salary';

interface Filters {
  role: string;
  sector: string;
  city: string;
  contract_type: string;
  min_exp: number;
  max_exp: number;
}

const defaultFilters: Filters = {
  role: '', sector: '', city: '', contract_type: '', min_exp: 0, max_exp: 50,
};

export default function SalarissenPage() {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [entries, setEntries] = useState<SalaryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEntries = useCallback(async (f: Filters) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (f.role) params.set('role', f.role);
    if (f.sector) params.set('sector', f.sector);
    if (f.city) params.set('city', f.city);
    if (f.contract_type) params.set('contract_type', f.contract_type);
    if (f.min_exp > 0) params.set('min_exp', String(f.min_exp));
    if (f.max_exp < 50) params.set('max_exp', String(f.max_exp));
    const res = await fetch(`/api/salaries?${params.toString()}`);
    const data = await res.json();
    setEntries(Array.isArray(data) ? data : []);
    setLoading(false);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchEntries(filters), 300);
    return () => clearTimeout(t);
  }, [filters, fetchEntries]);

  const update = (key: keyof Filters, value: string | number) =>
    setFilters((f) => ({ ...f, [key]: value }));

  const salaries = entries.map((e) => e.gross_monthly_salary);
  const median = calcMedian(salaries);
  const p25 = calcP25(salaries);
  const p75 = calcP75(salaries);
  const hasFilters = JSON.stringify(filters) !== JSON.stringify(defaultFilters);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Salarisoverzicht</h1>
        <p className="text-gray-500 mt-1">
          {loading ? 'Laden...' : `${entries.length} salarissen gevonden`}
        </p>
      </div>

      {/* Horizontal filter bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-5">
        <div className="flex flex-wrap gap-3 items-end">
          {/* Role search */}
          <div className="flex-1 min-w-40">
            <label className="block text-xs font-medium text-gray-500 mb-1">Functie</label>
            <input
              type="text"
              placeholder="Zoek op functie..."
              value={filters.role}
              onChange={(e) => update('role', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Sector */}
          <div className="min-w-36">
            <label className="block text-xs font-medium text-gray-500 mb-1">Sector</label>
            <select
              value={filters.sector}
              onChange={(e) => update('sector', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Alle sectoren</option>
              {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* City */}
          <div className="min-w-32">
            <label className="block text-xs font-medium text-gray-500 mb-1">Stad</label>
            <select
              value={filters.city}
              onChange={(e) => update('city', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Alle steden</option>
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Contract type */}
          <div className="min-w-28">
            <label className="block text-xs font-medium text-gray-500 mb-1">Contract</label>
            <select
              value={filters.contract_type}
              onChange={(e) => update('contract_type', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Alle types</option>
              {CONTRACT_TYPES.map((c) => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>

          {/* Experience range */}
          <div className="min-w-36">
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Ervaring: {filters.min_exp}–{filters.max_exp} jr
            </label>
            <div className="flex gap-1.5 items-center">
              <input
                type="number" min={0} max={filters.max_exp} value={filters.min_exp}
                onChange={(e) => update('min_exp', parseInt(e.target.value) || 0)}
                className="w-14 border border-gray-300 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <span className="text-gray-400 text-sm">–</span>
              <input
                type="number" min={filters.min_exp} max={50} value={filters.max_exp}
                onChange={(e) => update('max_exp', parseInt(e.target.value) || 50)}
                className="w-14 border border-gray-300 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Clear */}
          {hasFilters && (
            <button
              onClick={() => setFilters(defaultFilters)}
              className="px-3 py-2 text-sm text-gray-500 hover:text-indigo-600 border border-gray-200 rounded-lg hover:border-indigo-300 transition-colors whitespace-nowrap"
            >
              × Wis filters
            </button>
          )}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
        {[
          { label: 'Resultaten', value: entries.length.toLocaleString('nl-NL') },
          { label: 'Mediaan', value: median > 0 ? formatEuro(median) : '–' },
          { label: 'P25', value: p25 > 0 ? formatEuro(p25) : '–' },
          { label: 'P75', value: p75 > 0 ? formatEuro(p75) : '–' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
            <p className="text-lg font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-5">
        <h2 className="font-semibold text-gray-900 mb-4">Salarisverdeling</h2>
        {loading ? (
          <div className="h-[220px] bg-gray-100 animate-pulse rounded-lg" />
        ) : (
          <SalaryChart entries={entries} />
        )}
      </div>

      {/* Table — full width */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Alle salarissen</h2>
        </div>
        {loading ? (
          <div className="p-5 space-y-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-10 bg-gray-100 animate-pulse rounded-lg" />
            ))}
          </div>
        ) : (
          <SalaryTable entries={entries} />
        )}
      </div>
    </div>
  );
}

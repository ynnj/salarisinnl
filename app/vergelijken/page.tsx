'use client';

import { useState } from 'react';
import BenchmarkResult from '@/components/BenchmarkResult';
import { SECTORS, CITIES } from '@/types/salary';
import type { SalaryEntry } from '@/types/salary';
import { calcPercentile, calcMedian, calcP25, calcP75 } from '@/lib/salary-utils';

interface BenchmarkForm {
  role: string;
  sector: string;
  city: string;
  years_experience: number;
  gross_monthly_salary: number;
}

interface BenchmarkData {
  entries: SalaryEntry[];
  percentile: number;
  median: number;
  p25: number;
  p75: number;
}

const emptyForm: BenchmarkForm = {
  role: '',
  sector: '',
  city: '',
  years_experience: 0,
  gross_monthly_salary: 0,
};

export default function VergelijkenPage() {
  const [form, setForm] = useState<BenchmarkForm>(emptyForm);
  const [result, setResult] = useState<BenchmarkData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (key: keyof BenchmarkForm, value: string | number) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const handleCompare = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const params = new URLSearchParams();
      if (form.sector) params.set('sector', form.sector);
      if (form.role) params.set('role', form.role);
      if (form.city) params.set('city', form.city);
      // Experience ±3 years
      const expMin = Math.max(0, form.years_experience - 3);
      const expMax = form.years_experience + 3;
      params.set('min_exp', String(expMin));
      params.set('max_exp', String(expMax));

      const res = await fetch(`/api/salaries?${params.toString()}`);
      const data: SalaryEntry[] = await res.json();

      if (!Array.isArray(data) || data.length === 0) {
        setError('Niet genoeg vergelijkbare functies gevonden. Probeer bredere criteria.');
        setLoading(false);
        return;
      }

      const salaries = data.map((e) => e.gross_monthly_salary);
      const percentile = calcPercentile(salaries, form.gross_monthly_salary);

      setResult({
        entries: data,
        percentile,
        median: calcMedian(salaries),
        p25: calcP25(salaries),
        p75: calcP75(salaries),
      });
    } catch {
      setError('Er ging iets mis. Probeer het opnieuw.');
    } finally {
      setLoading(false);
    }
  };

  const isValid = form.sector && form.years_experience >= 0 && form.gross_monthly_salary > 0;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Vergelijk mijn salaris</h1>
        <p className="text-gray-500 mt-1">
          Ontdek hoe jouw salaris zich verhoudt tot vergelijkbare functies in Nederland.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8 space-y-5 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Functietitel (optioneel)</label>
          <input
            type="text"
            placeholder="bv. Software Engineer"
            value={form.role}
            onChange={(e) => update('role', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Sector *</label>
          <select
            value={form.sector}
            onChange={(e) => update('sector', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Kies een sector</option>
            {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Stad (optioneel)</label>
          <select
            value={form.city}
            onChange={(e) => update('city', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Alle steden</option>
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jaren ervaring *</label>
            <input
              type="number"
              min={0}
              max={50}
              value={form.years_experience}
              onChange={(e) => update('years_experience', parseInt(e.target.value) || 0)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bruto salaris/mnd (€) *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">€</span>
              <input
                type="number"
                min={500}
                max={100000}
                step={100}
                placeholder="4500"
                value={form.gross_monthly_salary || ''}
                onChange={(e) => update('gross_monthly_salary', parseInt(e.target.value) || 0)}
                className="w-full border border-gray-300 rounded-lg pl-8 pr-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">{error}</p>
        )}

        <button
          onClick={handleCompare}
          disabled={!isValid || loading}
          className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Vergelijken...' : 'Vergelijk mijn salaris'}
        </button>
      </div>

      {result && (
        <BenchmarkResult
          entries={result.entries}
          userSalary={form.gross_monthly_salary}
          percentile={result.percentile}
          median={result.median}
          p25={result.p25}
          p75={result.p75}
        />
      )}
    </div>
  );
}

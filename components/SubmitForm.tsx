'use client';

import { useState } from 'react';
import { SECTORS, CITIES, COMPANY_SIZES, EDUCATION_LEVELS, CONTRACT_TYPES } from '@/types/salary';
import type { SalaryEntryInput } from '@/types/salary';

const TOTAL_STEPS = 3;

const emptyForm: SalaryEntryInput = {
  role: '',
  sector: '',
  contract_type: 'vast',
  years_experience: 0,
  education_level: 'HBO',
  city: '',
  company_size: '51-200',
  work_hours_per_week: 40,
  gross_monthly_salary: 0,
  company_name: '',
};

export default function SubmitForm() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<SalaryEntryInput>(emptyForm);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (key: keyof SalaryEntryInput, value: string | number) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/salaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Onbekende fout');
      }
      setSubmitted(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Er ging iets mis');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-12">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Bedankt voor jouw bijdrage!</h2>
        <p className="text-gray-600 mb-6">
          Jouw salaris is anoniem toegevoegd aan de database.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="/salarissen"
            className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Bekijk alle salarissen
          </a>
          <a
            href="/vergelijken"
            className="px-6 py-3 bg-white border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
          >
            Vergelijk mijn salaris
          </a>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between mb-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                  s < step
                    ? 'bg-indigo-600 text-white'
                    : s === step
                    ? 'bg-indigo-600 text-white ring-4 ring-indigo-100'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {s < step ? '✓' : s}
              </div>
              {s < TOTAL_STEPS && (
                <div className={`h-1 w-24 sm:w-40 rounded-full ${s < step ? 'bg-indigo-600' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Functie</span>
          <span>Achtergrond</span>
          <span>Salaris</span>
        </div>
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <div className="space-y-5">
          <h2 className="text-lg font-semibold text-gray-900">Stap 1: Jouw functie</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Functietitel *</label>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bedrijfsnaam <span className="text-gray-400 font-normal">(optioneel)</span>
            </label>
            <input
              type="text"
              placeholder="bv. ASML, Coolblue, ING"
              value={form.company_name ?? ''}
              onChange={(e) => update('company_name', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <p className="text-xs text-gray-400 mt-1">
              Naam wordt alleen getoond als er ≥5 submissions zijn voor dit bedrijf
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contract type *</label>
            <div className="flex gap-3">
              {CONTRACT_TYPES.map((ct) => (
                <label key={ct} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="contract_type"
                    value={ct}
                    checked={form.contract_type === ct}
                    onChange={() => update('contract_type', ct)}
                    className="accent-indigo-600"
                  />
                  <span className="text-sm capitalize">{ct}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={() => setStep(2)}
            disabled={!form.role || !form.sector}
            className="w-full py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Volgende →
          </button>
        </div>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <div className="space-y-5">
          <h2 className="text-lg font-semibold text-gray-900">Stap 2: Jouw achtergrond</h2>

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
              <label className="block text-sm font-medium text-gray-700 mb-1">Uren per week *</label>
              <input
                type="number"
                min={8}
                max={80}
                value={form.work_hours_per_week}
                onChange={(e) => update('work_hours_per_week', parseInt(e.target.value) || 40)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Opleidingsniveau *</label>
            <div className="flex flex-wrap gap-3">
              {EDUCATION_LEVELS.map((el) => (
                <label key={el} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="education_level"
                    value={el}
                    checked={form.education_level === el}
                    onChange={() => update('education_level', el)}
                    className="accent-indigo-600"
                  />
                  <span className="text-sm">{el}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stad *</label>
            <select
              value={form.city}
              onChange={(e) => update('city', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Kies een stad</option>
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bedrijfsgrootte *</label>
            <select
              value={form.company_size}
              onChange={(e) => update('company_size', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {COMPANY_SIZES.map((s) => <option key={s} value={s}>{s} medewerkers</option>)}
            </select>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="flex-1 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
            >
              ← Terug
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={!form.city}
              className="flex-1 py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Volgende →
            </button>
          </div>
        </div>
      )}

      {/* Step 3 */}
      {step === 3 && (
        <div className="space-y-5">
          <h2 className="text-lg font-semibold text-gray-900">Stap 3: Jouw salaris</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bruto maandsalaris (€) *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">€</span>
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
            <p className="text-xs text-gray-500 mt-1">
              Exclusief vakantiegeld, bonus en andere vergoedingen
            </p>
          </div>

          {/* Summary */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 space-y-2 text-sm">
            <p className="font-medium text-gray-900 mb-2">Samenvatting</p>
            <div className="grid grid-cols-2 gap-1 text-gray-600">
              <span>Functie:</span><span className="font-medium text-gray-900">{form.role}</span>
              <span>Sector:</span><span className="font-medium text-gray-900">{form.sector}</span>
              {form.company_name && <><span>Bedrijf:</span><span className="font-medium text-gray-900">{form.company_name}</span></>}
              <span>Stad:</span><span className="font-medium text-gray-900">{form.city}</span>
              <span>Ervaring:</span><span className="font-medium text-gray-900">{form.years_experience} jaar</span>
              <span>Contract:</span><span className="font-medium text-gray-900">{form.contract_type}</span>
            </div>
          </div>

          <p className="text-xs text-gray-500 bg-blue-50 border border-blue-100 rounded-lg p-3">
            🔒 Er worden geen persoonlijke gegevens opgeslagen. Jouw bijdrage is volledig anoniem.
          </p>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">{error}</p>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => setStep(2)}
              className="flex-1 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
            >
              ← Terug
            </button>
            <button
              onClick={handleSubmit}
              disabled={!form.gross_monthly_salary || loading}
              className="flex-1 py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Opslaan...' : 'Verstuur anoniem'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

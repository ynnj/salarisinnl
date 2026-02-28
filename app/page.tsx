import Link from 'next/link';
import { createServerClient, isConfigured } from '@/lib/supabase';
import { formatEuro, calcMedian } from '@/lib/salary-utils';
import type { SalaryEntry } from '@/types/salary';

export const dynamic = 'force-dynamic';

async function getStats() {
  if (!isConfigured) return { total: 0, avgSalary: 0, topSector: '–', recent: [] };

  try {
    const supabase = createServerClient();
    const { data } = await supabase
      .from('salary_entries')
      .select('gross_monthly_salary, sector, role, city, created_at')
      .eq('approved', true)
      .order('created_at', { ascending: false });

    if (!data || data.length === 0) {
      return { total: 0, avgSalary: 0, topSector: '–', recent: [] };
    }

    const salaries = data.map((e: Pick<SalaryEntry, 'gross_monthly_salary'>) => e.gross_monthly_salary);
    const sectorCounts = data.reduce((acc: Record<string, number>, e: Pick<SalaryEntry, 'sector'>) => {
      acc[e.sector] = (acc[e.sector] || 0) + 1;
      return acc;
    }, {});
    const topSector = Object.entries(sectorCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '–';

    return {
      total: data.length,
      avgSalary: calcMedian(salaries),
      topSector,
      recent: data.slice(0, 5),
    };
  } catch {
    return { total: 0, avgSalary: 0, topSector: '–', recent: [] };
  }
}

export default async function HomePage() {
  const stats = await getStats();

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">
            Wat verdienen anderen in Nederland?
          </h1>
          <p className="text-lg sm:text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
            Anoniem salarissen vergelijken en delen. Transparantie op de arbeidsmarkt,
            voor iedereen.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/toevoegen"
              className="px-6 py-3 bg-white text-indigo-700 font-semibold rounded-lg hover:bg-indigo-50 transition-colors"
            >
              Voeg jouw salaris toe
            </Link>
            <Link
              href="/salarissen"
              className="px-6 py-3 bg-indigo-500 text-white font-semibold rounded-lg hover:bg-indigo-400 transition-colors border border-indigo-400"
            >
              Bekijk salarissen
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 text-center">
            <p className="text-3xl font-bold text-indigo-600">{stats.total.toLocaleString('nl-NL')}</p>
            <p className="text-gray-600 mt-1">Ingediende salarissen</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 text-center">
            <p className="text-3xl font-bold text-indigo-600">
              {stats.avgSalary > 0 ? formatEuro(stats.avgSalary) : '–'}
            </p>
            <p className="text-gray-600 mt-1">Mediaan salaris (bruto/maand)</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 text-center">
            <p className="text-3xl font-bold text-indigo-600 truncate">{stats.topSector}</p>
            <p className="text-gray-600 mt-1">Meest actieve sector</p>
          </div>
        </div>

        {/* Recent entries */}
        {stats.recent.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recente toevoegingen</h2>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <ul className="divide-y divide-gray-100">
                {stats.recent.map((entry: Pick<SalaryEntry, 'role' | 'city' | 'gross_monthly_salary' | 'created_at'> & { id?: string }, idx: number) => (
                  <li key={idx} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-gray-900">{entry.role}</p>
                      <p className="text-sm text-gray-500">{entry.city}</p>
                    </div>
                    <span className="font-semibold text-indigo-600 shrink-0">
                      {formatEuro(entry.gross_monthly_salary)}/mnd
                    </span>
                  </li>
                ))}
              </ul>
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                <Link href="/salarissen" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                  Bekijk alle salarissen →
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="mt-12 bg-indigo-50 rounded-xl p-8 text-center border border-indigo-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Weet jij wat je waard bent?</h2>
          <p className="text-gray-600 mb-4">
            Vergelijk jouw salaris met vergelijkbare functies in jouw sector.
          </p>
          <Link
            href="/vergelijken"
            className="inline-block px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Vergelijk mijn salaris
          </Link>
        </div>
      </section>
    </div>
  );
}

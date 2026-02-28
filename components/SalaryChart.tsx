'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { buildSalaryBuckets } from '@/lib/salary-utils';
import type { SalaryEntry } from '@/types/salary';

interface Props {
  entries: SalaryEntry[];
  userSalary?: number;
}

export default function SalaryChart({ entries, userSalary }: Props) {
  const buckets = buildSalaryBuckets(entries);

  if (entries.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
        Geen data beschikbaar voor huidige filters
      </div>
    );
  }

  const userBucket = userSalary
    ? buckets.find((b) => userSalary >= b.range[0] && userSalary < b.range[1])
    : null;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={buckets} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
        <Tooltip
          formatter={(value) => [value, 'Personen']}
          labelFormatter={(label) => `Salaris: ${label}`}
        />
        <Bar
          dataKey="count"
          fill="#6366f1"
          radius={[4, 4, 0, 0]}
          name="Personen"
        />
        {userBucket && (
          <ReferenceLine
            x={userBucket.label}
            stroke="#ef4444"
            strokeDasharray="4 4"
            label={{ value: 'Jij', fill: '#ef4444', fontSize: 11 }}
          />
        )}
      </BarChart>
    </ResponsiveContainer>
  );
}

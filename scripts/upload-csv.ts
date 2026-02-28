import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const csv = readFileSync('scripts/nlsalaris-reddit.csv', 'utf-8');
const [headerLine, ...lines] = csv.trim().split('\n');
const headers = headerLine.split(',');

const rows = lines.map((line) => {
  // handle quoted fields
  const values: string[] = [];
  let cur = '';
  let inQuote = false;
  for (const ch of line) {
    if (ch === '"') { inQuote = !inQuote; continue; }
    if (ch === ',' && !inQuote) { values.push(cur); cur = ''; continue; }
    cur += ch;
  }
  values.push(cur);

  const obj: Record<string, string | number> = {};
  headers.forEach((h, i) => {
    const v = values[i] ?? '';
    obj[h] = ['years_experience', 'gross_monthly_salary', 'work_hours_per_week'].includes(h)
      ? parseInt(v) || 0
      : v; // created_at is passed as-is (ISO string)
  });
  return obj;
});

async function main() {
  const BATCH = 50;
  let inserted = 0;
  let errors = 0;

  console.log(`Uploading ${rows.length} rows to Supabase...\n`);

  for (let i = 0; i < rows.length; i += BATCH) {
    const batch = rows.slice(i, i + BATCH);
    const { error } = await supabase.from('salary_entries').insert(batch);
    if (error) {
      console.error(`Batch ${Math.floor(i / BATCH) + 1} error:`, error.message);
      errors += batch.length;
    } else {
      inserted += batch.length;
      process.stdout.write(`\rInserted ${inserted}/${rows.length}...`);
    }
  }

  console.log(`\n\n✓ Done: ${inserted} inserted, ${errors} errors`);
}

main().catch(console.error);

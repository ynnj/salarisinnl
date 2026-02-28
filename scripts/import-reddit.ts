import { writeFileSync } from 'fs';

const USER_AGENT = 'SalarisNL-importer/1.0';
const MAX_PAGES = 10; // 10 × 100 = up to 1000 posts
const DELAY_MS = 1500; // be polite to Reddit

// ── Sector mapping ──────────────────────────────────────────────────────────
const SECTOR_MAP: [RegExp, string][] = [
  [/it|tech|software|ict|digital|cloud|data|cyber|ai\b|ml\b/i, 'IT & Tech'],
  [/financ|bank|verzeker|accountan|audit|belasting|tax|invest|vermogen/i, 'Finance & Banking'],
  [/zorg|gezondheid|medisch|medic|arts|verpleeg|apothe|psych|therapie/i, 'Gezondheidszorg'],
  [/onderwijs|school|universit|hogeschool|leraar|docent|educati/i, 'Onderwijs'],
  [/overheid|gemeente|rijk|ministerie|publiek|defensie|politie/i, 'Overheid'],
  [/marketing|communicat|pr\b|reclame|media|content|journalist/i, 'Marketing & Communicatie'],
  [/engineering|werktuig|elektro|mechanic|construc|infra|industri/i, 'Engineering'],
  [/retail|winkel|handel|inkoop|logist|supply|transport|magazijn/i, 'Logistiek'],
  [/juridisch|jurist|advocaat|notaris|recht|legal/i, 'Juridisch'],
  [/hr\b|human resource|recruit|personeel/i, 'HR & Recruitment'],
  [/logistiek|supply chain|warehouse|transport|scheepvaart/i, 'Logistiek'],
  [/consult/i, 'Consulting'],
  [/bouw|vastgoed|architec|makelaar|construct/i, 'Bouw & Vastgoed'],
  [/sales|commerci/i, 'Marketing & Communicatie'],
];

function mapSector(raw: string): string {
  for (const [pattern, sector] of SECTOR_MAP) {
    if (pattern.test(raw)) return sector;
  }
  return 'Overig';
}

// ── Education mapping ────────────────────────────────────────────────────────
function mapEducation(raw: string): string {
  const r = raw.toLowerCase();
  if (/phd|doctoraat|promov/.test(r)) return 'PhD';
  if (/wo\b|universit|master|bachelor/.test(r)) return 'WO';
  if (/hbo/.test(r)) return 'HBO';
  if (/mbo/.test(r)) return 'MBO';
  // fallback based on degree names
  if (/ing\b|bsc|beng/.test(r)) return 'HBO';
  if (/msc|meng|drs|mr\b/.test(r)) return 'WO';
  return 'HBO'; // most common default
}

// ── Company size mapping ─────────────────────────────────────────────────────
function mapCompanySize(raw: string): string {
  const num = parseInt(raw.replace(/[^0-9]/g, ''));
  if (isNaN(num)) {
    if (/10\.000|20\.000|100\.000|200k|>10000/i.test(raw)) return '1000+';
    return '51-200';
  }
  if (num <= 10) return '1-10';
  if (num <= 50) return '11-50';
  if (num <= 200) return '51-200';
  if (num <= 1000) return '201-1000';
  return '1000+';
}

// ── City normaliser ──────────────────────────────────────────────────────────
const KNOWN_CITIES = [
  'Amsterdam', 'Rotterdam', 'Den Haag', 'Utrecht', 'Eindhoven',
  'Groningen', 'Tilburg', 'Almere', 'Breda', 'Nijmegen',
  'Leiden', 'Maastricht', 'Haarlem', 'Arnhem', 'Enschede',
];

function mapCity(raw: string): string {
  const r = raw.trim();
  for (const city of KNOWN_CITIES) {
    if (r.toLowerCase().includes(city.toLowerCase())) return city;
  }
  if (/thuis|remote|hybr/i.test(r)) return 'Thuis/Remote';
  return 'Overig';
}

// ── Experience parser ────────────────────────────────────────────────────────
function parseExperience(raw: string): number | null {
  const m = raw.match(/(\d+([.,]\d+)?)\s*(jaar|jr|y)/i);
  if (m) return Math.round(parseFloat(m[1].replace(',', '.')));
  const n = parseFloat(raw.replace(',', '.'));
  if (!isNaN(n) && n < 60) return Math.round(n);
  return null;
}

// ── Salary parser ────────────────────────────────────────────────────────────
function parseSalary(raw: string): number | null {
  // strip currency symbols, tildes, spaces
  const cleaned = raw.replace(/[€~\s]/g, '').replace(',', '.');
  // handle Dutch thousands separator: 93.500 → 93500
  const fixed = cleaned.replace(/\.(\d{3})/g, '$1');
  const n = parseFloat(fixed);
  if (isNaN(n) || n < 500) return null;
  return Math.round(n);
}

// ── Field extractor ──────────────────────────────────────────────────────────
function extract(text: string, ...patterns: RegExp[]): string | null {
  for (const pattern of patterns) {
    const m = text.match(pattern);
    if (m?.[1]?.trim()) return m[1].trim();
  }
  return null;
}

// ── Parse one Reddit post ────────────────────────────────────────────────────
interface ParsedEntry {
  role: string;
  sector: string;
  years_experience: number;
  city: string;
  company_size: string;
  education_level: string;
  gross_monthly_salary: number;
  contract_type: string;
  work_hours_per_week: number;
  created_at: string;
}

function parsePost(title: string, body: string, created_at: string): ParsedEntry | null {
  const t = body.replace(/\*+/g, ''); // strip markdown bold

  // Role: prefer body functietitel, fallback to post title
  const role =
    extract(t, /Functietitel[:\s]+(.+)/i, /Functie[:\s]+(.+)/i) ??
    title.trim();

  if (!role || role.length < 2) return null;

  // Sector
  const sectorRaw = extract(t, /Sector\/Industrie[:\s]+(.+)/i, /Sector[:\s]+(.+)/i, /Industrie[:\s]+(.+)/i);
  const sector = mapSector(sectorRaw ?? role);

  // Education
  const eduRaw = extract(t, /Opleiding[:\s]+(.+)/i);
  const education_level = mapEducation(eduRaw ?? '');

  // Experience
  const expRaw = extract(t, /Werkervaring[:\s]+(.+)/i);
  const years_experience = expRaw ? (parseExperience(expRaw) ?? 0) : 0;

  // City
  const cityRaw = extract(t, /Stad\/Regio werklocatie[:\s]+(.+)/i, /Stad[:\s]+(.+)/i, /Locatie[:\s]+(.+)/i);
  const city = mapCity(cityRaw ?? '');

  // Company size
  const sizeRaw = extract(t, /Aantal werknemers[:\s]+(.+)/i, /Werknemers[:\s]+(.+)/i);
  const company_size = mapCompanySize(sizeRaw ?? '');

  // Hours
  const hoursRaw = extract(t, /Werkuren per week[:\s]+(\d+)/i, /Uren per week[:\s]+(\d+)/i);
  const work_hours_per_week = hoursRaw ? (parseInt(hoursRaw) || 40) : 40;

  // Salary — try monthly first, then annual
  const monthlyRaw = extract(
    t,
    /Brutosalaris per maand[:\s]+([€~\d.,\s]+)/i,
    /Bruto maandsalaris[:\s]+([€~\d.,\s]+)/i,
    /Nettosalaris per maand[:\s]+[€~\d.,\s]+.*?bruto[:\s]+([€~\d.,\s]+)/i,
  );

  const annualRaw = extract(
    t,
    /Brutosalaris per jaar[:\s]+([€~\d.,\s]+)/i,
    /Bruto jaarsalaris[:\s]+([€~\d.,\s]+)/i,
    /Jaarsalaris[:\s]+([€~\d.,\s]+)/i,
  );

  let gross_monthly_salary: number | null = null;

  if (monthlyRaw) {
    gross_monthly_salary = parseSalary(monthlyRaw);
  }

  if (!gross_monthly_salary && annualRaw) {
    const annual = parseSalary(annualRaw);
    if (annual) gross_monthly_salary = Math.round(annual / 12);
  }

  if (!gross_monthly_salary || gross_monthly_salary < 500 || gross_monthly_salary > 50000) {
    return null;
  }

  // Contract type — ZZP / freelance detection
  const isZZP = /zzp|freelance|zelfstandig/i.test(t);
  const isTijdelijk = /tijdelijk|tijdelijke|contract voor bepaalde tijd/i.test(t);
  const contract_type = isZZP ? 'zzp' : isTijdelijk ? 'tijdelijk' : 'vast';

  return {
    role: role.slice(0, 100),
    sector,
    years_experience,
    city,
    company_size,
    education_level,
    gross_monthly_salary,
    contract_type,
    work_hours_per_week: Math.min(Math.max(work_hours_per_week, 8), 80),
    created_at,
  };
}

type RedditPost = { id: string; title: string; body: string; created_at: string };

// ── Reddit fetch ─────────────────────────────────────────────────────────────
async function fetchSort(sort: string): Promise<RedditPost[]> {
  const collected: RedditPost[] = [];
  let after: string | undefined;

  for (let page = 0; page < MAX_PAGES; page++) {
    const t = sort === 'top' || sort === 'controversial' ? '&t=all' : '';
    const url = `https://www.reddit.com/r/NLSalaris/${sort}.json?limit=100${t}${after ? `&after=${after}` : ''}`;
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (!res.ok) { console.warn(`  HTTP ${res.status} on page ${page + 1}`); break; }

    const json = await res.json() as { data: { children: { data: { id: string; title: string; selftext: string; created_utc: number } }[]; after?: string } };
    const posts = json.data.children;
    collected.push(...posts.map((c) => ({
      id: c.data.id,
      title: c.data.title,
      body: c.data.selftext,
      created_at: new Date(c.data.created_utc * 1000).toISOString(),
    })));

    console.log(`  [${sort}] page ${page + 1}: ${posts.length} posts (total: ${collected.length})`);
    after = json.data.after ?? undefined;
    if (!after || posts.length < 100) break;
    await new Promise((r) => setTimeout(r, DELAY_MS));
  }

  return collected;
}

// ── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  const SORTS = ['new', 'top', 'hot', 'controversial'];
  const seenIds = new Set<string>();
  const allPosts: RedditPost[] = [];

  for (const sort of SORTS) {
    console.log(`\nFetching r/NLSalaris/${sort}...`);
    const posts = await fetchSort(sort);
    let newCount = 0;
    for (const p of posts) {
      if (!seenIds.has(p.id)) { seenIds.add(p.id); allPosts.push(p); newCount++; }
    }
    console.log(`  → ${newCount} new unique posts (${posts.length - newCount} duplicates skipped)`);
  }

  console.log(`\nTotal unique posts: ${allPosts.length}`);

  const allParsed: ParsedEntry[] = [];
  let totalFetched = 0;

  for (const { title, body, created_at } of allPosts) {
    totalFetched++;
    if (!body || body === '[removed]' || body === '[deleted]') continue;
    const parsed = parsePost(title, body, created_at);
    if (parsed) allParsed.push(parsed);
  }

  console.log(`\nTotal fetched: ${totalFetched} posts`);
  console.log(`Successfully parsed: ${allParsed.length} entries`);
  console.log(`Skipped (unparseable): ${totalFetched - allParsed.length}\n`);

  if (allParsed.length === 0) {
    console.log('Nothing to export.');
    return;
  }

  const headers = [
    'role', 'sector', 'years_experience', 'city', 'company_size',
    'education_level', 'gross_monthly_salary', 'contract_type', 'work_hours_per_week', 'created_at',
  ];

  const csvRows = [
    headers.join(','),
    ...allParsed.map((e) =>
      headers.map((h) => {
        const val = String(e[h as keyof ParsedEntry] ?? '');
        return val.includes(',') ? `"${val}"` : val;
      }).join(',')
    ),
  ];

  const outputPath = 'scripts/nlsalaris-reddit.csv';
  writeFileSync(outputPath, csvRows.join('\n'), 'utf-8');
  console.log(`\n✓ Saved ${allParsed.length} entries to ${outputPath}`);
}

main().catch(console.error);

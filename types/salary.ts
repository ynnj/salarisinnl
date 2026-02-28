export interface SalaryEntry {
  id: string;
  created_at: string;
  role: string;
  sector: string;
  years_experience: number;
  city: string;
  company_size: string;
  company_name?: string | null;
  education_level: string;
  gross_monthly_salary: number;
  contract_type: string;
  work_hours_per_week: number;
  approved: boolean;
}

export type SalaryEntryInput = Omit<SalaryEntry, 'id' | 'created_at' | 'approved'>;

export const SECTORS = [
  'IT & Tech',
  'Finance & Banking',
  'Gezondheidszorg',
  'Onderwijs',
  'Overheid',
  'Marketing & Communicatie',
  'Engineering',
  'Retail',
  'Juridisch',
  'HR & Recruitment',
  'Logistiek',
  'Consulting',
  'Media & Entertainment',
  'Bouw & Vastgoed',
  'Overig',
] as const;

export const CITIES = [
  'Amsterdam',
  'Rotterdam',
  'Den Haag',
  'Utrecht',
  'Eindhoven',
  'Groningen',
  'Tilburg',
  'Almere',
  'Breda',
  'Nijmegen',
  'Leiden',
  'Maastricht',
  'Haarlem',
  'Arnhem',
  'Enschede',
  'Thuis/Remote',
  'Overig',
] as const;

export const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-1000', '1000+'] as const;

export const EDUCATION_LEVELS = ['MBO', 'HBO', 'WO', 'PhD'] as const;

export const CONTRACT_TYPES = ['vast', 'tijdelijk', 'zzp'] as const;

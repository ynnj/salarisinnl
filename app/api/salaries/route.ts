import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerClient } from '@/lib/supabase';

const salarySchema = z.object({
  role: z.string().min(2).max(100),
  sector: z.string().min(2).max(100),
  years_experience: z.number().int().min(0).max(50),
  city: z.string().min(2).max(100),
  company_size: z.enum(['1-10', '11-50', '51-200', '201-1000', '1000+']),
  education_level: z.enum(['MBO', 'HBO', 'WO', 'PhD']),
  gross_monthly_salary: z.number().int().min(500).max(100000),
  contract_type: z.enum(['vast', 'tijdelijk', 'zzp']),
  work_hours_per_week: z.number().int().min(8).max(80).default(40),
  company_name: z.string().max(100).optional().nullable(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const supabase = createServerClient();

  let query = supabase
    .from('salary_entries')
    .select('*')
    .eq('approved', true)
    .order('created_at', { ascending: false });

  const role = searchParams.get('role');
  if (role) query = query.ilike('role', `%${role}%`);

  const sector = searchParams.get('sector');
  if (sector) query = query.eq('sector', sector);

  const city = searchParams.get('city');
  if (city) query = query.eq('city', city);

  const contractType = searchParams.get('contract_type');
  if (contractType) query = query.eq('contract_type', contractType);

  const minExp = searchParams.get('min_exp');
  if (minExp) query = query.gte('years_experience', parseInt(minExp));

  const maxExp = searchParams.get('max_exp');
  if (maxExp) query = query.lte('years_experience', parseInt(maxExp));

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = salarySchema.parse(body);

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('salary_entries')
      .insert(parsed)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Ongeldige invoer', details: err.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Serverfout' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabase';

export async function GET() {
  try {
    const supabase = getSupabaseClient();

    const { data, error } = await supabase
      .from('qr_codes')
      .select('code, scanned')
      .order('code');

    if (error) {
      console.error('Error fetching codes:', error);
      return NextResponse.json({ error: 'Failed to fetch codes' }, { status: 500 });
    }

    // Transform the data to match the expected format
    const codes: { [key: string]: boolean } = {};
    data.forEach(row => {
      codes[row.code] = row.scanned;
    });

    return NextResponse.json({ codes });
  } catch (error) {
    console.error('Error reading codes:', error);
    return NextResponse.json({ error: 'Failed to read codes' }, { status: 500 });
  }
}

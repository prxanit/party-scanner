import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const { code } = await request.json();

    if (!code) {
      return NextResponse.json({ error: 'Code is required' }, { status: 400 });
    }

    const supabase = getSupabaseClient();

    // Check if code exists and get its current status
    const { data: existingCode, error: fetchError } = await supabase
      .from('qr_codes')
      .select('scanned')
      .eq('code', code)
      .single();

    if (fetchError) {
      console.error('Error fetching code:', fetchError);
      return NextResponse.json({ error: 'Invalid code' }, { status: 404 });
    }

    // Check if already scanned
    if (existingCode.scanned) {
      return NextResponse.json({ error: 'Code already scanned' }, { status: 400 });
    }

    // Update code status
    const { error: updateError } = await supabase
      .from('qr_codes')
      .update({ scanned: true })
      .eq('code', code);

    if (updateError) {
      console.error('Error updating code:', updateError);
      return NextResponse.json({ error: 'Failed to update code' }, { status: 500 });
    }

    return NextResponse.json({ success: true, code });
  } catch (error) {
    console.error('Error updating code:', error);
    return NextResponse.json({ error: 'Failed to update code' }, { status: 500 });
  }
}

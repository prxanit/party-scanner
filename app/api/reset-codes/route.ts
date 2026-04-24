import { NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '@/lib/supabase';

export async function POST() {
  try {
    const supabaseAdmin = getSupabaseAdminClient();

    // Reset all codes to false
    const { error } = await supabaseAdmin
      .from('qr_codes')
      .update({ scanned: false });

    if (error) {
      console.error('Error resetting codes:', error);
      return NextResponse.json({ error: 'Failed to reset codes' }, { status: 500 });
    }

    // Get the count of codes
    const { count, error: countError } = await supabaseAdmin
      .from('qr_codes')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      console.error('Error counting codes:', countError);
      return NextResponse.json({
        success: true,
        message: 'All codes reset successfully'
      });
    }

    return NextResponse.json({
      success: true,
      message: 'All codes reset successfully',
      totalCodes: count
    });
  } catch (error) {
    console.error('Error resetting codes:', error);
    return NextResponse.json({ error: 'Failed to reset codes' }, { status: 500 });
  }
}

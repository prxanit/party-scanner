import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { getSupabaseAdminClient } from '@/lib/supabase';

export async function POST() {
  try {
    // Read the existing codes from JSON file
    const filePath = path.join(process.cwd(), 'public', 'qrcode', 'codes.json');
    const fileContents = await fs.readFile(filePath, 'utf8');
    const codes = JSON.parse(fileContents);

    // Transform the data for insertion
    const codesToInsert = Object.entries(codes).map(([code, scanned]) => ({
      code,
      scanned: scanned as boolean
    }));

    const supabaseAdmin = getSupabaseAdminClient();

    // Insert the codes into Supabase
    const { data, error } = await supabaseAdmin
      .from('qr_codes')
      .insert(codesToInsert)
      .select();

    if (error) {
      console.error('Error migrating codes:', error);
      return NextResponse.json({ error: 'Failed to migrate codes' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: `Migrated ${data.length} codes successfully`,
      codes: data
    });
  } catch (error) {
    console.error('Error during migration:', error);
    return NextResponse.json({ error: 'Migration failed' }, { status: 500 });
  }
}

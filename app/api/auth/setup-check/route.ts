import { NextResponse } from 'next/server';

export async function GET() {
  try {
    console.log('[Auth SetupCheck] Checking if admin_users table is empty...');

    const { createClient } = await import('@/lib/supabase-server');
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('admin_users')
      .select('id')
      .limit(1);

    if (error) {
      console.error('[Auth SetupCheck] Error checking admin_users:', error);
      
      // If the table doesn't exist yet (code 42P01), treat as setup required
      const isTableMissing = error.code === '42P01' || 
        (error.message && error.message.includes('does not exist'));
      
      return NextResponse.json({
        error: isTableMissing ? 'Table not ready' : 'Failed to check admin setup status',
        setupRequired: isTableMissing ? true : false,
      }, { status: isTableMissing ? 200 : 500 });
    }

    const setupRequired = !data || data.length === 0;
    console.log('[Auth SetupCheck] Setup required:', setupRequired);

    return NextResponse.json({ setupRequired });
  } catch (error) {
    console.error('[Auth SetupCheck] Error:', error);
    return NextResponse.json(
      { error: 'Failed to check admin setup status', setupRequired: false },
      { status: 500 }
    );
  }
}
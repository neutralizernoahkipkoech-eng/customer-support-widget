import { NextResponse } from 'next/server';

function jsonResponse(
  body: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

export async function GET() {
  try {
    const { createClient } = await import('@/lib/supabase-server');
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('admin_users')
      .select('id')
      .limit(1);

    if (error) {
      console.error(
        '[Auth SetupCheck] Error checking admin_users:',
        error
      );

      const isTableMissing =
        error.code === '42P01' ||
        error.message?.includes('does not exist');

      return jsonResponse(
        {
          error: isTableMissing
            ? 'Table not ready.'
            : 'Failed to check admin setup status.',
          setupRequired: isTableMissing,
        },
        isTableMissing ? 200 : 500
      );
    }

    const setupRequired = !data || data.length === 0;

    return jsonResponse({
      setupRequired,
    });
  } catch (error) {
    console.error('[Auth SetupCheck] Error:', error);

    return jsonResponse(
      {
        error: 'Failed to check admin setup status.',
        setupRequired: false,
      },
      500
    );
  }
}
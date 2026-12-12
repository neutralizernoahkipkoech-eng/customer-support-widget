import { NextRequest, NextResponse } from 'next/server';
import { verifySession, SESSION_COOKIE } from '@/lib/auth';

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = await verifySession(token);

    if (!session) {
      return jsonResponse({ error: 'Unauthorized.' }, 401);
    }

    const limitParam = Number(request.nextUrl.searchParams.get('limit'));
    const limit =
      Number.isFinite(limitParam) && limitParam > 0
        ? Math.min(Math.floor(limitParam), 500)
        : 100;

    const { createClient } = await import('@/lib/supabase-server');
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('conversations')
      .select('id, user_message, ai_response, session_id, timestamp')
      .order('timestamp', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('[Conversations API] Supabase fetch error:', error);
      return jsonResponse(
        { error: 'Failed to load conversations.' },
        500
      );
    }

    return jsonResponse({ conversations: data ?? [] });
  } catch (error) {
    console.error('[Conversations API] GET error:', error);
    return jsonResponse(
      { error: 'Failed to load conversations.' },
      500
    );
  }
}
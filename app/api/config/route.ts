import { NextRequest, NextResponse } from 'next/server';
import { WidgetConfig, DEFAULT_CONFIG } from '@/lib/types';
import { verifySession, SESSION_COOKIE } from '@/lib/auth';

export async function GET() {
  try {
    const { createClient } = await import('@/lib/supabase-server');
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('config')
      .select('*')
      .eq('id', 1)
      .single();

    if (error) {
      console.error('Supabase config fetch error:', error);
      return NextResponse.json({ config: { ...DEFAULT_CONFIG } });
    }

    const config: WidgetConfig = {
      businessName: data.business_name || DEFAULT_CONFIG.businessName,
      logo: data.logo_url || DEFAULT_CONFIG.logo,
      welcomeMessage: data.welcome_message || DEFAULT_CONFIG.welcomeMessage,
      systemPrompt: data.system_prompt || DEFAULT_CONFIG.systemPrompt,
      primaryColor: data.primary_color || DEFAULT_CONFIG.primaryColor,
      secondaryColor: data.secondary_color || DEFAULT_CONFIG.secondaryColor,
      backgroundColor: data.background_color || DEFAULT_CONFIG.backgroundColor,
      faqKnowledge: data.knowledge_base || DEFAULT_CONFIG.faqKnowledge,
      suggestedQuestions: data.suggested_questions || DEFAULT_CONFIG.suggestedQuestions,
    };

    return NextResponse.json({
      config,
      admin_email: data.admin_email || null,
    });
  } catch (error) {
    console.error('Config GET error:', error);
    return NextResponse.json({ config: { ...DEFAULT_CONFIG } });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Verify the user is authenticated via the local session cookie
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = await verifySession(token);

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { createClient } = await import('@/lib/supabase-server');
    const supabase = await createClient();

    const { config, admin_email } = await request.json();

    // Build update object
    const updateData: Record<string, any> = {};

    if (config) {
      updateData.business_name = config.businessName;
      updateData.logo_url = config.logo;
      updateData.welcome_message = config.welcomeMessage;
      updateData.system_prompt = config.systemPrompt;
      updateData.primary_color = config.primaryColor;
      updateData.secondary_color = config.secondaryColor;
      updateData.background_color = config.backgroundColor;
      updateData.knowledge_base = config.faqKnowledge;
      updateData.suggested_questions = config.suggestedQuestions;
    }

    if (admin_email !== undefined) {
      updateData.admin_email = admin_email;
    }

    // If nothing to update, return
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ success: true });
    }

    const { error } = await supabase
      .from('config')
      .upsert(
        { id: 1, ...updateData },
        { onConflict: 'id' }
      );

    if (error) {
      console.error('Supabase update error:', error);
      return NextResponse.json(
        { error: 'Failed to update config' },
        { status: 500 }
      );
    }

    return NextResponse.json({ config, admin_email, success: true });
  } catch (error) {
    console.error('Config API error:', error);
    return NextResponse.json(
      { error: 'Failed to update config' },
      { status: 500 }
    );
  }
}
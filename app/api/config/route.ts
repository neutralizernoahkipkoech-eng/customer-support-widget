import { NextRequest, NextResponse } from 'next/server';
import { WidgetConfig, DEFAULT_CONFIG } from '@/lib/types';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('config')
      .select('*')
      .eq('id', 1)
      .single();

    if (error) {
      console.error('Supabase config fetch error:', error);
      // Return default config if nothing in DB yet
      return NextResponse.json({ config: { ...DEFAULT_CONFIG } });
    }

    // Map database columns to WidgetConfig format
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
      has_admin_password: !!data.admin_password,
    });
  } catch (error) {
    console.error('Config GET error:', error);
    return NextResponse.json({ config: { ...DEFAULT_CONFIG } });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { config, password, admin_email } = await request.json();

    // Check password: try env var first, then Supabase
    let authorized = false;
    const envPassword = process.env.ADMIN_PASSWORD;

    if (envPassword && password === envPassword) {
      authorized = true;
    }

    if (!authorized) {
      const { data: configData } = await supabase
        .from('config')
        .select('admin_password')
        .eq('id', 1)
        .single();

      if (configData?.admin_password && password === configData.admin_password) {
        authorized = true;
      }
    }

    if (!authorized) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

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
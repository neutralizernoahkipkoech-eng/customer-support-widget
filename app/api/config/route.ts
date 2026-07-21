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

    return NextResponse.json({ config });
  } catch (error) {
    console.error('Config GET error:', error);
    return NextResponse.json({ config: { ...DEFAULT_CONFIG } });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { config, password } = await request.json();

    // Simple password protection
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    if (password !== adminPassword) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (!config) {
      return NextResponse.json(
        { error: 'Config is required' },
        { status: 400 }
      );
    }

    // Map WidgetConfig format to database columns
    const { error } = await supabase
      .from('config')
      .update({
        business_name: config.businessName,
        logo_url: config.logo,
        welcome_message: config.welcomeMessage,
        system_prompt: config.systemPrompt,
        primary_color: config.primaryColor,
        secondary_color: config.secondaryColor,
        background_color: config.backgroundColor,
        knowledge_base: config.faqKnowledge,
        suggested_questions: config.suggestedQuestions,
      })
      .eq('id', 1);

    if (error) {
      console.error('Supabase update error:', error);
      return NextResponse.json(
        { error: 'Failed to update config' },
        { status: 500 }
      );
    }

    return NextResponse.json({ config, success: true });
  } catch (error) {
    console.error('Config API error:', error);
    return NextResponse.json(
      { error: 'Failed to update config' },
      { status: 500 }
    );
  }
}

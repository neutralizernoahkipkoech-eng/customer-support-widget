import { NextRequest, NextResponse } from 'next/server';
import { WidgetConfig, DEFAULT_CONFIG } from '@/lib/types';
import { verifySession, SESSION_COOKIE } from '@/lib/auth';

const MAX_TEXT_LENGTH = 20000;
const MAX_SHORT_TEXT_LENGTH = 500;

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

function cleanText(
  value: unknown,
  fallback: string,
  maxLength = MAX_TEXT_LENGTH
): string {
  return typeof value === 'string'
    ? value.slice(0, maxLength)
    : fallback;
}

function cleanColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') {
    return fallback;
  }

  const color = value.trim();

  return /^#[0-9a-fA-F]{6}$/.test(color) ? color : fallback;
}

function cleanSuggestedQuestions(value: unknown): string[] {
  if (Array.isArray(value)) {
    const questions = value
      .filter(
        (question): question is string =>
          typeof question === 'string' &&
          question.trim().length > 0
      )
      .map((question) => question.trim().slice(0, 300))
      .slice(0, 10);

    return questions.length > 0
      ? questions
      : DEFAULT_CONFIG.suggestedQuestions;
  }

  if (typeof value === 'string') {
    const questions = value
      .split(',')
      .map((question) => question.trim().slice(0, 300))
      .filter(Boolean)
      .slice(0, 10);

    return questions.length > 0
      ? questions
      : DEFAULT_CONFIG.suggestedQuestions;
  }

  return DEFAULT_CONFIG.suggestedQuestions;
}

function cleanEmail(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const email = value.trim().toLowerCase().slice(0, 320);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return emailRegex.test(email) ? email : null;
}

function normalizeConfig(
  config: Partial<WidgetConfig> | null | undefined
): WidgetConfig {
  return {
    businessName: cleanText(
      config?.businessName,
      DEFAULT_CONFIG.businessName,
      MAX_SHORT_TEXT_LENGTH
    ),
    logo: cleanText(config?.logo, DEFAULT_CONFIG.logo, 2000),
    welcomeMessage: cleanText(
      config?.welcomeMessage,
      DEFAULT_CONFIG.welcomeMessage,
      2000
    ),
    systemPrompt: cleanText(
      config?.systemPrompt,
      DEFAULT_CONFIG.systemPrompt
    ),
    primaryColor: cleanColor(
      config?.primaryColor,
      DEFAULT_CONFIG.primaryColor
    ),
    secondaryColor: cleanColor(
      config?.secondaryColor,
      DEFAULT_CONFIG.secondaryColor
    ),
    backgroundColor: cleanColor(
      config?.backgroundColor,
      DEFAULT_CONFIG.backgroundColor
    ),
    faqKnowledge: cleanText(
      config?.faqKnowledge,
      DEFAULT_CONFIG.faqKnowledge,
      50000
    ),
    suggestedQuestions: cleanSuggestedQuestions(
      config?.suggestedQuestions
    ),
  };
}

function toPublicConfig(config: WidgetConfig): WidgetConfig {
  return {
    ...config,

    // Keep the response shape intact without exposing private
    // admin instructions or business knowledge to visitors.
    systemPrompt: '',
    faqKnowledge: '',
  };
}

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = await verifySession(token);
    const isAdmin = Boolean(session);

    const { createClient } = await import('@/lib/supabase-server');
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('config')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error || !data) {
      if (error) {
        console.error(
          '[Config API] Supabase config fetch error:',
          error
        );
      }

      const defaultConfig = { ...DEFAULT_CONFIG };

      return jsonResponse({
        config: isAdmin
          ? defaultConfig
          : toPublicConfig(defaultConfig),
        admin_email: null,
      });
    }

    const config = normalizeConfig({
      businessName: data.business_name,
      logo: data.logo_url,
      welcomeMessage: data.welcome_message,
      systemPrompt: data.system_prompt,
      primaryColor: data.primary_color,
      secondaryColor: data.secondary_color,
      backgroundColor: data.background_color,
      faqKnowledge: data.knowledge_base,
      suggestedQuestions: data.suggested_questions,
    });

    return jsonResponse({
      config: isAdmin ? config : toPublicConfig(config),
      admin_email: isAdmin ? cleanEmail(data.admin_email) : null,
    });
  } catch (error) {
    console.error('[Config API] GET error:', error);

    return jsonResponse({
      config: toPublicConfig({ ...DEFAULT_CONFIG }),
      admin_email: null,
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = await verifySession(token);

    if (!session) {
      return jsonResponse({ error: 'Unauthorized.' }, 401);
    }

    const body = await request.json().catch(() => null);

    if (!body || typeof body !== 'object') {
      return jsonResponse(
        { error: 'Invalid request body.' },
        400
      );
    }

    const { config, admin_email } = body as {
      config?: Partial<WidgetConfig>;
      admin_email?: unknown;
    };

    const updateData: Record<string, unknown> = {};
    let normalizedConfig: WidgetConfig | undefined;
    let normalizedAdminEmail: string | null | undefined;

    if (config) {
      normalizedConfig = normalizeConfig(config);

      updateData.business_name = normalizedConfig.businessName;
      updateData.logo_url = normalizedConfig.logo;
      updateData.welcome_message =
        normalizedConfig.welcomeMessage;
      updateData.system_prompt = normalizedConfig.systemPrompt;
      updateData.primary_color = normalizedConfig.primaryColor;
      updateData.secondary_color =
        normalizedConfig.secondaryColor;
      updateData.background_color =
        normalizedConfig.backgroundColor;
      updateData.knowledge_base =
        normalizedConfig.faqKnowledge;
      updateData.suggested_questions =
        normalizedConfig.suggestedQuestions;
    }

    if (admin_email !== undefined) {
      normalizedAdminEmail = cleanEmail(admin_email);

      if (!normalizedAdminEmail) {
        return jsonResponse(
          {
            error:
              'Please enter a valid admin email address.',
          },
          400
        );
      }

      updateData.admin_email = normalizedAdminEmail;
    }

    if (Object.keys(updateData).length === 0) {
      return jsonResponse({
        success: true,
        message: 'No configuration changes were provided.',
      });
    }

    const { createClient } = await import('@/lib/supabase-server');
    const supabase = await createClient();

    const { error } = await supabase
      .from('config')
      .upsert(
        {
          id: 1,
          ...updateData,
        },
        {
          onConflict: 'id',
        }
      );

    if (error) {
      console.error(
        '[Config API] Supabase update error:',
        error
      );

      return jsonResponse(
        { error: 'Failed to update config.' },
        500
      );
    }

    return jsonResponse({
      success: true,
      config: normalizedConfig,
      admin_email: normalizedAdminEmail,
    });
  } catch (error) {
    console.error('[Config API] POST error:', error);

    return jsonResponse(
      { error: 'Failed to update config.' },
      500
    );
  }
}
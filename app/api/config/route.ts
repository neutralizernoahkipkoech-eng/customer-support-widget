import { NextRequest, NextResponse } from 'next/server';
import { WidgetConfig, DEFAULT_CONFIG } from '@/lib/types';

// Simple in-memory config store (in production, use a database)
let currentConfig: WidgetConfig = { ...DEFAULT_CONFIG };

export async function GET() {
  return NextResponse.json({ config: currentConfig });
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

    currentConfig = { ...DEFAULT_CONFIG, ...config };
    return NextResponse.json({ config: currentConfig, success: true });
  } catch (error) {
    console.error('Config API error:', error);
    return NextResponse.json(
      { error: 'Failed to update config' },
      { status: 500 }
    );
  }
}
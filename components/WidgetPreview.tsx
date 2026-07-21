'use client';

import { WidgetConfig } from '@/lib/types';

interface Props {
  config: WidgetConfig;
}

export default function WidgetPreview({ config }: Props) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-lg">
      {/* Preview Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-xs font-bold text-gray-500">
            CS
          </div>
          <span className="text-xs font-medium text-gray-500">Widget Preview</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-green-500">● Live</span>
        </div>
      </div>

      {/* Preview Content */}
      <div className="p-4">
        {/* Chat Bubble Preview */}
        <div
          className="mb-4 rounded-2xl border border-gray-200 p-4"
          style={{ backgroundColor: config.backgroundColor || '#ffffff' }}
        >
          {/* Header */}
          <div
            className="mb-3 flex items-center gap-2 rounded-xl px-3 py-2"
            style={{ backgroundColor: config.primaryColor || '#2563eb' }}
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-[10px] text-white font-bold">
              {config.logo ? '🖼' : 'CS'}
            </div>
            <span className="text-sm font-medium text-white">{config.businessName || 'Customer Support'}</span>
          </div>

          {/* Welcome Message */}
          <div className="mb-3">
            <div className="mb-1 flex items-start gap-2">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-300 text-[10px] font-bold text-gray-600">
                AI
              </div>
              <div
                className="rounded-xl rounded-tl-none px-3 py-2 text-xs text-gray-700"
                style={{ backgroundColor: config.secondaryColor || '#f3f4f6' }}
              >
                {config.welcomeMessage || 'Hello! How can I help you today?'}
              </div>
            </div>
          </div>

          {/* Suggested Questions */}
          <div className="flex flex-wrap gap-1.5">
            {config.suggestedQuestions.slice(0, 2).map((q, i) => (
              <span
                key={i}
                className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[10px] text-blue-600"
              >
                {q}
              </span>
            ))}
          </div>
        </div>

        {/* Color Preview */}
        <div className="rounded-xl border border-gray-200 p-3">
          <h4 className="mb-2 text-xs font-medium text-gray-500">Color Scheme</h4>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div
                className="h-6 w-6 rounded-full border border-gray-300"
                style={{ backgroundColor: config.primaryColor }}
              />
              <span className="text-xs text-gray-600">Primary</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="h-6 w-6 rounded-full border border-gray-300"
                style={{ backgroundColor: config.secondaryColor }}
              />
              <span className="text-xs text-gray-600">Secondary</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="h-6 w-6 rounded-full border border-gray-300"
                style={{ backgroundColor: config.backgroundColor }}
              />
              <span className="text-xs text-gray-600">Background</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
'use client';

import {
  Bot,
  ChevronDown,
  MessageCircle,
  Palette,
  SendHorizontal,
  Sparkles,
} from 'lucide-react';
import { WidgetConfig } from '@/lib/types';

interface Props {
  config: WidgetConfig;
}

export default function WidgetPreview({ config }: Props) {
  const primaryColor = config.primaryColor || '#0891b2';
  const secondaryColor = config.secondaryColor || '#f1f5f9';
  const backgroundColor = config.backgroundColor || '#ffffff';
  const businessName = config.businessName || 'Customer Support';

  const rawQuestions = config.suggestedQuestions as unknown;
  const suggestedQuestions: string[] = Array.isArray(rawQuestions)
    ? rawQuestions.filter(
        (question): question is string =>
          typeof question === 'string' && question.trim().length > 0
      )
    : typeof rawQuestions === 'string'
      ? rawQuestions
          .split(',')
          .map((question) => question.trim())
          .filter(Boolean)
      : [];

  const colorScheme = [
    {
      label: 'Primary',
      value: primaryColor,
    },
    {
      label: 'Secondary',
      value: secondaryColor,
    },
    {
      label: 'Background',
      value: backgroundColor,
    },
  ];

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950 shadow-2xl shadow-black/30">
      {/* Preview header */}
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-xs font-black text-white">
            CS
          </div>

          <div>
            <p className="text-xs font-bold text-white">Widget Preview</p>
            <p className="text-[10px] text-slate-500">
              Customer-facing appearance
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          LIVE
        </span>
      </div>

      <div className="space-y-4 p-4">
        {/* Chat preview */}
        <div
          className="overflow-hidden rounded-3xl border border-slate-200 shadow-xl"
          style={{ backgroundColor }}
        >
          {/* Chat header */}
          <div
            className="relative flex items-center gap-3 overflow-hidden px-4 py-3.5 text-white"
            style={{
              background: `linear-gradient(135deg, ${primaryColor}, #1d4ed8)`,
            }}
          >
            <div className="absolute -right-6 -top-8 h-20 w-20 rounded-full bg-white/15 blur-xl" />

            <div className="relative shrink-0">
              {config.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={config.logo}
                  alt={`${businessName} logo`}
                  className="h-10 w-10 rounded-xl border border-white/30 object-cover shadow-md"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-white/20 shadow-md backdrop-blur">
                  <Bot className="h-5 w-5" />
                </div>
              )}

              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-400" />
            </div>

            <div className="relative min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-sm font-bold">{businessName}</p>
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-200" />
              </div>
              <p className="mt-0.5 text-[11px] text-white/85">
                Online · Replies instantly
              </p>
            </div>

            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15">
              <ChevronDown className="h-4 w-4" />
            </div>
          </div>

          {/* Messages */}
          <div className="px-4 py-4">
            <div className="flex items-start gap-2.5">
              <div
                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white shadow-md"
                style={{
                  background: `linear-gradient(135deg, ${primaryColor}, #2563eb)`,
                }}
              >
                <Bot className="h-4 w-4" />
              </div>

              <div className="min-w-0">
                <div
                  className="whitespace-pre-wrap break-words rounded-2xl rounded-bl-md border border-slate-200/70 px-3.5 py-2.5 text-xs leading-5 text-slate-700 shadow-sm"
                  style={{ backgroundColor: secondaryColor }}
                >
                  {config.welcomeMessage ||
                    'Hello! How can I help you today?'}
                </div>

                <p className="mt-1.5 px-1 text-[10px] text-slate-400">
                  AI Assistant · Just now
                </p>
              </div>
            </div>

            {/* Suggested questions */}
            {suggestedQuestions.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2 pl-10">
                {suggestedQuestions.slice(0, 3).map((question, index) => (
                  <span
                    key={`${question}-${index}`}
                    className="max-w-full truncate rounded-full border px-3 py-1.5 text-[11px] font-semibold shadow-sm"
                    style={{
                      borderColor: `${primaryColor}55`,
                      backgroundColor: `${primaryColor}14`,
                      color: primaryColor,
                    }}
                    title={question}
                  >
                    {question}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Input preview */}
          <div className="border-t border-slate-200 px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-400">
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span className="truncate">Type your message...</span>
              </div>

              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
                style={{
                  background: `linear-gradient(135deg, ${primaryColor}, #2563eb)`,
                }}
                aria-hidden="true"
              >
                <SendHorizontal className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>

        {/* Colour scheme */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <h4 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
            <Palette className="h-4 w-4 text-cyan-300" />
            Colour Scheme
          </h4>

          <div className="space-y-2.5">
            {colorScheme.map((color) => (
              <div
                key={color.label}
                className="flex items-center justify-between gap-3 rounded-xl bg-slate-900 px-3 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-6 w-6 rounded-full border border-white/20 shadow-inner"
                    style={{ backgroundColor: color.value }}
                  />
                  <span className="text-xs font-semibold text-slate-300">
                    {color.label}
                  </span>
                </div>

                <code className="text-[11px] font-semibold uppercase text-slate-500">
                  {color.value}
                </code>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

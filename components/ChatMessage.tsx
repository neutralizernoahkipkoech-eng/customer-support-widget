'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Check, Copy, UserRound } from 'lucide-react';
import { ChatMessage as ChatMessageType } from '@/lib/types';

interface Props {
  message: ChatMessageType;
  primaryColor?: string;
  secondaryColor?: string;
}

export default function ChatMessage({
  message,
  primaryColor,
  secondaryColor,
}: Props) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const mainColor = primaryColor || '#0891b2';

  const formattedTime = message.timestamp
    ? new Intl.DateTimeFormat('en-KE', {
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date(message.timestamp))
    : '';

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`group mb-4 flex items-start gap-2.5 px-4 ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      {!isUser && (
        <div
          className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white shadow-md"
          style={{
            background: `linear-gradient(135deg, ${mainColor}, #2563eb)`,
          }}
          aria-hidden="true"
        >
          <Bot className="h-4 w-4" />
        </div>
      )}

      <div
        className={`flex max-w-[82%] flex-col ${
          isUser ? 'items-end' : 'items-start'
        }`}
      >
        <div
          className={`whitespace-pre-wrap break-words px-4 py-3 text-sm leading-6 shadow-sm ${
            isUser
              ? 'rounded-2xl rounded-br-md text-white'
              : 'rounded-2xl rounded-bl-md border border-slate-200/70 text-slate-800'
          }`}
          style={{
            background: isUser
              ? `linear-gradient(135deg, ${mainColor}, #2563eb)`
              : secondaryColor || '#f8fafc',
          }}
        >
          {message.content}
        </div>

        <div
          className={`mt-1.5 flex items-center gap-2 px-1 text-[10px] text-slate-400 ${
            isUser ? 'flex-row-reverse' : ''
          }`}
        >
          <span>{isUser ? 'You' : 'AI Assistant'}</span>

          {formattedTime && message.timestamp && (
            <>
              <span aria-hidden="true">-</span>
              <time dateTime={new Date(message.timestamp).toISOString()}>
                {formattedTime}
              </time>
            </>
          )}

          {!isUser && message.content && (
            <button
              type="button"
              onClick={copyMessage}
              className="ml-1 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold text-slate-400 opacity-0 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 group-hover:opacity-100"
              aria-label={copied ? 'Message copied' : 'Copy assistant message'}
              title={copied ? 'Copied' : 'Copy message'}
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-500" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {isUser && (
        <div
          className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-md"
          aria-hidden="true"
        >
          <UserRound className="h-4 w-4" />
        </div>
      )}
    </motion.div>
  );
}
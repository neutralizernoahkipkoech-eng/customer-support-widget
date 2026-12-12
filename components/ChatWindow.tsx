'use client';

import { useEffect, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { TextStreamChatTransport } from 'ai';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Bot,
  ChevronDown,
  RotateCcw,
  SendHorizontal,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useChatStore, useConfigStore } from '@/lib/store';
import ChatMessage from './ChatMessage';
import TypingIndicator from './TypingIndicator';

export default function ChatWindow() {
  const { isOpen, setOpen } = useChatStore();
  const { config } = useConfigStore();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lastNotifiedMessageId = useRef<string | null>(null);
  const [inputValue, setInputValue] = useState('');

  const raw = config.suggestedQuestions as unknown;
  const safeQuestions: string[] = Array.isArray(raw)
    ? raw.filter(
        (question): question is string =>
          typeof question === 'string' && question.trim().length > 0
      )
    : typeof raw === 'string'
      ? raw
          .split(',')
          .map((question) => question.trim())
          .filter(Boolean)
      : [];

  const { messages, sendMessage, status, error, clearError } = useChat({
    transport: new TextStreamChatTransport({
      api: '/api/chat',
      body: {
        systemPrompt: config.systemPrompt,
        faqKnowledge: config.faqKnowledge,
      },
    }),
    onError: (err) => {
      console.error('[Chat] Error:', err);
    },
  });

  const isLoading = status === 'streaming' || status === 'submitted';
  const maxChars = 1000;
  const primaryColor = config.primaryColor || '#0891b2';
  const backgroundColor = config.backgroundColor || '#ffffff';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    });
  }, [messages, isLoading]);

  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 250);

    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
  }, [inputValue]);

  useEffect(() => {
    if (isLoading || messages.length === 0) return;

    const lastMessage = messages[messages.length - 1];

    if (
      lastMessage.role !== 'assistant' ||
      lastNotifiedMessageId.current === lastMessage.id
    ) {
      return;
    }

    let textContent = '';

    if ('parts' in lastMessage) {
      for (const part of lastMessage.parts) {
        if (part.type === 'text' && 'text' in part) {
          textContent += part.text;
        }
      }
    }

    if (textContent.trim()) {
      lastNotifiedMessageId.current = lastMessage.id;

      window.dispatchEvent(
        new CustomEvent('chat-new-message', {
          detail: { aiResponse: textContent },
        })
      );
    }
  }, [messages, isLoading]);

  const sendChatMessage = (message: string) => {
    const trimmed = message.trim();

    if (!trimmed || isLoading || trimmed.length > maxChars) {
      return;
    }

    window.dispatchEvent(
      new CustomEvent('chat-new-message', {
        detail: { userMessage: trimmed },
      })
    );

    clearError();
    sendMessage({ text: trimmed });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const trimmed = inputValue.trim();
    if (!trimmed || isLoading) return;

    setInputValue('');
    sendChatMessage(trimmed);
  };

  if (!isOpen) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 50, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 50, scale: 0.95 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="fixed bottom-24 right-4 z-[9999] flex max-h-[calc(100dvh-7.5rem)] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-[1.75rem] border border-slate-200 shadow-2xl shadow-black/30 sm:right-6"
      style={{ backgroundColor }}
      aria-label="AI customer support chat window"
    >
      <div
        className="relative flex shrink-0 items-center gap-3 overflow-hidden px-5 py-4 text-white"
        style={{
          background: `linear-gradient(135deg, ${primaryColor}, #1d4ed8)`,
        }}
      >
        <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/15 blur-xl" />
        <div className="absolute -bottom-12 left-16 h-24 w-24 rounded-full bg-cyan-300/20 blur-xl" />

        <div className="relative shrink-0">
          {config.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={config.logo}
              alt={config.businessName || 'Business logo'}
              className="h-11 w-11 rounded-2xl border border-white/30 object-cover shadow-lg"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-white/20 shadow-lg backdrop-blur">
              <Bot className="h-6 w-6" />
            </div>
          )}

          <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-400" />
        </div>

        <div className="relative min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-bold sm:text-base">
              {config.businessName || 'Customer Support'}
            </h3>
            <Sparkles className="h-4 w-4 shrink-0 text-cyan-200" />
          </div>

          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/85">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            Online - Replies instantly
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen(false)}
          className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          aria-label="Minimize chat"
          title="Minimize chat"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      </div>

      <div
        className="min-h-[320px] flex-1 overflow-y-auto scroll-smooth py-4"
        style={{ maxHeight: '430px', backgroundColor }}
        aria-live="polite"
      >
        {messages.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center px-6 py-8 text-center">
            <div
              className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${primaryColor}, #2563eb)`,
              }}
            >
              <Bot className="h-7 w-7" />
            </div>

            <p className="mb-2 max-w-xs text-sm font-semibold leading-6 text-slate-800">
              {config.welcomeMessage || 'Hello! How can I help you today?'}
            </p>

            <p className="mb-5 text-xs leading-5 text-slate-500">
              Choose a suggested question below or type your own message.
            </p>

            {safeQuestions.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2">
                {safeQuestions.map((question, index) => (
                  <button
                    key={`${question}-${index}`}
                    type="button"
                    onClick={() => sendChatMessage(question)}
                    className="rounded-full border px-3.5 py-2 text-xs font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    style={{
                      borderColor: `${primaryColor}55`,
                      backgroundColor: `${primaryColor}14`,
                      color: primaryColor,
                    }}
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {messages.map((message) => {
          let textContent = '';

          if ('parts' in message) {
            for (const part of message.parts) {
              if (part.type === 'text' && 'text' in part) {
                textContent += part.text;
              }
            }
          }

          if (!textContent && message.role === 'assistant') {
            return null;
          }

          return (
            <ChatMessage
              key={message.id}
              message={{
                id: message.id,
                role: message.role === 'user' ? 'user' : 'assistant',
                content: textContent,
              }}
              primaryColor={config.primaryColor}
              secondaryColor={config.secondaryColor}
            />
          );
        })}

        {isLoading && <TypingIndicator />}

        {error && (
          <div className="mx-4 my-3 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

            <div className="min-w-0 flex-1">
              <p className="font-semibold">Message could not be sent</p>
              <p className="mt-1 text-xs leading-5 text-red-600">
                {error.message ||
                  'Sorry, something went wrong. Please try again.'}
              </p>

              <button
                type="button"
                onClick={clearError}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-red-700 transition hover:text-red-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Dismiss and try again
              </button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t border-slate-200 p-4"
        style={{ backgroundColor }}
      >
        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === 'Enter' &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();

                if (inputValue.trim() && !isLoading) {
                  event.currentTarget.closest('form')?.requestSubmit();
                }
              }
            }}
            placeholder="Type your message..."
            disabled={isLoading}
            rows={1}
            maxLength={maxChars}
            aria-label="Type your message"
            className="max-h-[120px] min-h-[46px] flex-1 resize-none overflow-y-auto rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm leading-5 text-slate-800 shadow-inner outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-100 disabled:cursor-not-allowed disabled:opacity-60"
          />

          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            aria-label="Send message"
            title="Send message"
            className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-2xl text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-200 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
            style={{
              background: `linear-gradient(135deg, ${primaryColor}, #2563eb)`,
            }}
          >
            <SendHorizontal className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between gap-3 text-[10px] text-slate-400">
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Secure AI support
          </span>

          <span>
            {inputValue.length}/{maxChars} - Enter to send
          </span>
        </div>
      </form>
    </motion.section>
  );
}
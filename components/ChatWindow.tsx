'use client';

import { useEffect, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { TextStreamChatTransport } from 'ai';
import { motion } from 'framer-motion';
import { useChatStore } from '@/lib/store';
import { useConfigStore } from '@/lib/store';
import ChatMessage from './ChatMessage';
import TypingIndicator from './TypingIndicator';

export default function ChatWindow() {
  const { isOpen, setOpen, addMessage } = useChatStore();
  const { config } = useConfigStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [inputValue, setInputValue] = useState('');
  const raw = config.suggestedQuestions as unknown;
  const safeQuestions: string[] = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw.split(',').map((s: string) => s.trim()).filter(Boolean)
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

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Dispatch custom event for new messages (for notification bar)
  useEffect(() => {
    if (messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      let textContent = '';
      if ('parts' in lastMsg) {
        for (const part of lastMsg.parts) {
          if (part.type === 'text' && 'text' in part) {
            textContent += part.text;
          }
        }
      }
      if (lastMsg.role === 'assistant' && textContent) {
        window.dispatchEvent(
          new CustomEvent('chat-new-message', {
            detail: { aiResponse: textContent },
          })
        );
      }
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isLoading) return;
    if (trimmed.length > maxChars) return;

    // Dispatch user message event for notification
    window.dispatchEvent(
      new CustomEvent('chat-new-message', {
        detail: { userMessage: trimmed },
      })
    );

    setInputValue('');
    clearError();
    sendMessage({
      text: trimmed,
    });
  };

  const handleSuggestedQuestion = (question: string) => {
    if (isLoading) return;

    // Dispatch user message event for notification
    window.dispatchEvent(
      new CustomEvent('chat-new-message', {
        detail: { userMessage: question },
      })
    );

    clearError();
    sendMessage({
      text: question,
    });
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 50, scale: 0.95 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="fixed bottom-24 right-6 z-50 flex w-[380px] flex-col overflow-hidden rounded-2xl border border-gray-200 shadow-2xl"
      style={{ backgroundColor: config.backgroundColor || '#ffffff' }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 px-5 py-4"
        style={{ backgroundColor: config.primaryColor || '#2563eb' }}
      >
        {config.logo && (
          <img
            src={config.logo}
            alt={config.businessName}
            className="h-8 w-8 rounded-full object-cover"
          />
        )}
        {!config.logo && (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-sm">
            🤖
          </div>
        )}
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-white">
            {config.businessName || 'Customer Support'}
          </h3>
          <p className="text-xs text-white/80">We typically reply in minutes</p>
        </div>
        <button
          onClick={() => setOpen(false)}
          className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-white transition-colors hover:bg-white/30"
          aria-label="Minimize chat"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4" style={{ maxHeight: '400px', backgroundColor: config.backgroundColor || '#ffffff' }}>
        {messages.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center px-6 py-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: config.primaryColor || '#2563eb' }}>
              <span className="text-xl">🤖</span>
            </div>
            <p className="mb-2 text-sm font-medium text-gray-800">
              {config.welcomeMessage || 'Hello! How can I help you today?'}
            </p>
            <p className="mb-4 text-xs text-gray-500">
              Choose a question below or type your own
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {safeQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestedQuestion(question)}
                  className="rounded-full border px-3 py-1.5 text-xs transition-colors hover:opacity-80"
                  style={{
                    borderColor: config.primaryColor || '#2563eb',
                    backgroundColor: `${config.primaryColor}15` || '#eff6ff',
                    color: config.primaryColor || '#2563eb',
                  }}
                >
                  {question}
                </button>
              ))}
            </div>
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

          return (
            <ChatMessage
              key={message.id}
              message={{
                id: message.id,
                role: message.role === 'user' ? 'user' : 'assistant',
                content: textContent,
                timestamp: Date.now(),
              }}
              primaryColor={config.primaryColor}
              secondaryColor={config.secondaryColor}
            />
          );
        })}
        {isLoading && <TypingIndicator />}
        {error && (
          <div className="mx-4 my-2 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
            {error.message || 'Sorry, something went wrong. Please try again.'}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="border-t border-gray-200 p-4" style={{ backgroundColor: config.backgroundColor || '#ffffff' }}>
        <div className="flex items-end gap-2">
          <textarea
            value={inputValue}
            onChange={(e) => {
              if (e.target.value.length <= maxChars) {
                setInputValue(e.target.value);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (inputValue.trim() && !isLoading) {
                  handleSubmit(e);
                }
              }
            }}
            placeholder="Type your message..."
            disabled={isLoading}
            rows={1}
            className="flex-1 resize-none rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 outline-none transition-colors focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
            style={{ minHeight: '42px', maxHeight: '120px' }}
          />
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            aria-label="Send message"
            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl text-white transition-all hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50"
            style={{ backgroundColor: config.primaryColor || '#2563eb' }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5m0 0l-7 7m7-7l7 7" />
            </svg>
          </button>
        </div>
        <p className="mt-1 text-right text-[10px] text-gray-400">
          {inputValue.length}/{maxChars} &middot; Enter to send
        </p>
      </form>
    </motion.div>
  );
}
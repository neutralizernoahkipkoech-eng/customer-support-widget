'use client';

import { motion } from 'framer-motion';
import { Bot } from 'lucide-react';

export default function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="flex items-start gap-2.5 px-4 py-2"
      role="status"
      aria-label="AI assistant is typing"
      aria-live="polite"
    >
      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-md">
        <Bot className="h-4.5 w-4.5" />
      </div>

      <div>
        <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-slate-200/70 bg-slate-50 px-4 py-3 shadow-sm">
          <span className="sr-only">AI assistant is typing</span>

          <span
            className="h-2 w-2 animate-bounce rounded-full bg-cyan-500"
            style={{ animationDelay: '0ms' }}
          />
          <span
            className="h-2 w-2 animate-bounce rounded-full bg-cyan-500"
            style={{ animationDelay: '150ms' }}
          />
          <span
            className="h-2 w-2 animate-bounce rounded-full bg-blue-600"
            style={{ animationDelay: '300ms' }}
          />
        </div>

        <p className="mt-1.5 px-1 text-[10px] text-slate-400">
          AI Assistant is typing...
        </p>
      </div>
    </motion.div>
  );
}
'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';
import { useChatStore, useConfigStore } from '@/lib/store';

export default function ChatButton() {
  const { isOpen, toggleOpen } = useChatStore();
  const { config } = useConfigStore();

  const primaryColor = config.primaryColor || '#0891b2';

  return (
    <div className="group fixed bottom-5 right-5 z-[9999] sm:bottom-6 sm:right-6">
      {!isOpen && (
        <div
          className="pointer-events-none absolute bottom-full right-0 mb-3 hidden whitespace-nowrap rounded-xl border border-white/10 bg-slate-900 px-4 py-2 text-sm font-semibold text-white opacity-0 shadow-2xl transition-all duration-300 group-hover:-translate-y-1 group-hover:opacity-100 md:block"
          aria-hidden="true"
        >
          Chat with our AI assistant
          <span className="absolute -bottom-1 right-6 h-2 w-2 rotate-45 border-b border-r border-white/10 bg-slate-900" />
        </div>
      )}

      {!isOpen && (
        <span
          className="absolute inset-0 animate-ping rounded-full opacity-25"
          style={{ backgroundColor: primaryColor }}
          aria-hidden="true"
        />
      )}

      <motion.button
        type="button"
        onClick={toggleOpen}
        whileHover={{ scale: 1.08, y: -2 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: 'spring', stiffness: 400, damping: 22 }}
        className="relative flex h-14 w-14 items-center justify-center rounded-full text-white shadow-2xl shadow-black/40 ring-1 ring-white/25 transition-shadow duration-300 hover:shadow-cyan-500/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300/50 sm:h-16 sm:w-16"
        style={{
          background: `linear-gradient(135deg, ${primaryColor}, #2563eb)`,
        }}
        aria-label={isOpen ? 'Close AI support chat' : 'Open AI support chat'}
        aria-expanded={isOpen}
        title={isOpen ? 'Close chat' : 'Chat with us'}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isOpen ? 'close' : 'open'}
            initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
            transition={{ duration: 0.18 }}
            className="flex items-center justify-center"
          >
            {isOpen ? (
              <X className="h-7 w-7" strokeWidth={2.4} />
            ) : (
              <MessageCircle className="h-7 w-7" strokeWidth={2.2} />
            )}
          </motion.span>
        </AnimatePresence>

        {!isOpen && (
          <span
            className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full border-2 border-slate-950 bg-emerald-400"
            aria-hidden="true"
          />
        )}
      </motion.button>
    </div>
  );
}
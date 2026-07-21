'use client';

import { motion } from 'framer-motion';
import { useChatStore } from '@/lib/store';
import { useConfigStore } from '@/lib/store';

export default function ChatButton() {
  const { isOpen, toggleOpen } = useChatStore();
  const { config } = useConfigStore();

  return (
    <motion.button
      onClick={toggleOpen}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg transition-shadow hover:shadow-xl"
      style={{ backgroundColor: config.primaryColor || '#2563eb' }}
      aria-label={isOpen ? 'Close chat' : 'Open chat'}
    >
      {isOpen ? (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      ) : (
        <span className="text-2xl leading-none">💬</span>
      )}
    </motion.button>
  );
}
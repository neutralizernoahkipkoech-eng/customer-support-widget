'use client';

import { motion } from 'framer-motion';
import { ChatMessage as ChatMessageType } from '@/lib/types';

interface Props {
  message: ChatMessageType;
  primaryColor?: string;
  secondaryColor?: string;
}

export default function ChatMessage({ message, primaryColor, secondaryColor }: Props) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`mb-3 flex items-start gap-2 px-4 ${isUser ? 'justify-end' : ''}`}
    >
      {!isUser && (
        <div
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
          style={{ backgroundColor: primaryColor || '#2563eb' }}
        >
          🤖
        </div>
      )}
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? 'rounded-tr-md text-white'
            : 'rounded-tl-md text-gray-800'
        }`}
        style={{
          backgroundColor: isUser ? (primaryColor || '#2563eb') : (secondaryColor || '#f3f4f6'),
        }}
      >
        {message.content}
      </div>
    </motion.div>
  );
}
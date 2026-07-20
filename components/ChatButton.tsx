'use client';

import { useChatStore } from '@/lib/store';

export default function ChatButton() {
  const { isOpen, toggleOpen } = useChatStore();

  return (
    <button
      onClick={toggleOpen}
      aria-label={isOpen ? 'Close chat' : 'Open chat'}
      className={`
        fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center
        rounded-full shadow-lg transition-all duration-300 hover:scale-110
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
        ${isOpen ? 'rotate-90 bg-red-500 hover:bg-red-600' : 'bg-blue-600 hover:bg-blue-700'}
      `}
    >
      {isOpen ? (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      )}
    </button>
  );
}
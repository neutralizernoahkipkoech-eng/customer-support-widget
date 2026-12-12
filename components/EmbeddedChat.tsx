'use client';

import { useEffect } from 'react';
import { useConfigStore } from '@/lib/store';
import ChatButton from './ChatButton';
import ChatWindow from './ChatWindow';

export default function EmbeddedChat() {
  const { loadConfig } = useConfigStore();

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  return (
    <div
      className="relative z-[9999]"
      aria-label="AI customer support chat"
      data-support-widget="embedded-chat"
    >
      <ChatButton />
      <ChatWindow />
    </div>
  );
}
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
    <>
      <ChatButton />
      <ChatWindow />
    </>
  );
}
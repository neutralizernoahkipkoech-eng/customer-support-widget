import { create } from 'zustand';
import { ChatMessage, WidgetConfig, DEFAULT_CONFIG } from './types';

interface ChatStore {
  messages: ChatMessage[];
  isOpen: boolean;
  isTyping: boolean;
  error: string | null;
  addMessage: (message: ChatMessage) => void;
  toggleOpen: () => void;
  setOpen: (open: boolean) => void;
  setTyping: (typing: boolean) => void;
  setError: (error: string | null) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  messages: [],
  isOpen: false,
  isTyping: false,
  error: null,
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
  setOpen: (open) => set({ isOpen: open }),
  setTyping: (typing) => set({ isTyping: typing }),
  setError: (error) => set({ error }),
  clearMessages: () => set({ messages: [] }),
}));

interface ConfigStore {
  config: WidgetConfig;
  loadConfig: () => void;
  saveConfig: (config: WidgetConfig) => void;
  resetConfig: () => void;
}

export const useConfigStore = create<ConfigStore>((set) => ({
  config: DEFAULT_CONFIG,
  loadConfig: () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('widget-config');
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as WidgetConfig;
          set({ config: { ...DEFAULT_CONFIG, ...parsed } });
        } catch {
          set({ config: DEFAULT_CONFIG });
        }
      }
    }
  },
  saveConfig: (config) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('widget-config', JSON.stringify(config));
    }
    set({ config });
  },
  resetConfig: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('widget-config');
    }
    set({ config: DEFAULT_CONFIG });
  },
}));
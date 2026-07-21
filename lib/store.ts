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
  loading: boolean;
  loadConfig: () => Promise<void>;
  saveConfig: (config: WidgetConfig) => Promise<void>;
  resetConfig: () => void;
}

export const useConfigStore = create<ConfigStore>((set) => ({
  config: DEFAULT_CONFIG,
  loading: false,
  loadConfig: async () => {
    set({ loading: true });
    try {
      const res = await fetch('/api/config');
      if (res.ok) {
        const data = await res.json();
        set({ config: { ...DEFAULT_CONFIG, ...data.config }, loading: false });
        return;
      }
    } catch (err) {
      console.error('Failed to load config from API:', err);
    }
    // Fallback: try localStorage
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('widget-config');
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as WidgetConfig;
          set({ config: { ...DEFAULT_CONFIG, ...parsed }, loading: false });
          return;
        } catch {
          // ignore parse errors
        }
      }
    }
    set({ config: DEFAULT_CONFIG, loading: false });
  },
  saveConfig: async (config) => {
    // Save to API
    try {
      const adminPassword = localStorage.getItem('admin-password') || 'admin123';
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config, password: adminPassword }),
      });
      if (res.ok) {
        set({ config });
        // Also cache in localStorage as fallback
        if (typeof window !== 'undefined') {
          localStorage.setItem('widget-config', JSON.stringify(config));
        }
        return;
      }
      console.error('Failed to save config via API');
    } catch (err) {
      console.error('Failed to save config via API:', err);
    }
    // Fallback: save to localStorage only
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

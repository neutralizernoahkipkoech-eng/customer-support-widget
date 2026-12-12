import { create } from 'zustand';
import {
  ChatMessage,
  WidgetConfig,
  DEFAULT_CONFIG,
} from './types';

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
    set((state) => {
      const existingIndex = state.messages.findIndex(
        (item) => item.id === message.id
      );

      if (existingIndex >= 0) {
        const messages = [...state.messages];
        messages[existingIndex] = message;

        return {
          messages,
          error: null,
        };
      }

      return {
        messages: [...state.messages, message].slice(-100),
        error: null,
      };
    }),

  toggleOpen: () =>
    set((state) => ({
      isOpen: !state.isOpen,
    })),

  setOpen: (open) => set({ isOpen: open }),

  setTyping: (typing) => set({ isTyping: typing }),

  setError: (error) => set({ error }),

  clearMessages: () =>
    set({
      messages: [],
      isTyping: false,
      error: null,
    }),
}));

interface ConfigStore {
  config: WidgetConfig;
  loading: boolean;
  loadConfig: () => Promise<void>;
  saveConfig: (config: WidgetConfig) => Promise<void>;
  resetConfig: () => void;
}

const CONFIG_STORAGE_KEY = 'widget-config';

function normalizeConfig(
  config?: Partial<WidgetConfig> | null
): WidgetConfig {
  const mergedConfig = {
    ...DEFAULT_CONFIG,
    ...(config ?? {}),
  };

  const rawQuestions =
    mergedConfig.suggestedQuestions as unknown;

  const suggestedQuestions = Array.isArray(rawQuestions)
    ? rawQuestions
        .filter(
          (question): question is string =>
            typeof question === 'string' &&
            question.trim().length > 0
        )
        .map((question) => question.trim().slice(0, 300))
        .slice(0, 10)
    : typeof rawQuestions === 'string'
      ? rawQuestions
          .split(',')
          .map((question) => question.trim().slice(0, 300))
          .filter(Boolean)
          .slice(0, 10)
      : DEFAULT_CONFIG.suggestedQuestions;

  return {
    ...mergedConfig,
    suggestedQuestions:
      suggestedQuestions.length > 0
        ? suggestedQuestions
        : DEFAULT_CONFIG.suggestedQuestions,
  };
}

function readStoredConfig(): WidgetConfig | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const stored = localStorage.getItem(CONFIG_STORAGE_KEY);

    if (!stored) {
      return null;
    }

    const parsed = JSON.parse(stored) as Partial<WidgetConfig>;
    return normalizeConfig(parsed);
  } catch (error) {
    console.error(
      'Failed to read stored widget config:',
      error
    );
    return null;
  }
}

function storeConfig(config: WidgetConfig) {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    // Cache only public widget appearance settings.
    const publicConfig: WidgetConfig = {
      ...config,
      systemPrompt: '',
      faqKnowledge: '',
    };

    localStorage.setItem(
      CONFIG_STORAGE_KEY,
      JSON.stringify(publicConfig)
    );
  } catch (error) {
    console.error('Failed to cache widget config:', error);
  }
}

export const useConfigStore = create<ConfigStore>((set) => ({
  config: DEFAULT_CONFIG,
  loading: false,

  loadConfig: async () => {
    set({ loading: true });

    try {
      const response = await fetch('/api/config', {
        method: 'GET',
        cache: 'no-store',
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json().catch(() => null);
        const config = normalizeConfig(data?.config);

        set({
          config,
          loading: false,
        });

        storeConfig(config);
        return;
      }

      console.error(
        'Failed to load config from API:',
        response.status,
        response.statusText
      );
    } catch (error) {
      console.error('Failed to load config from API:', error);
    }

    const storedConfig = readStoredConfig();

    set({
      config: storedConfig ?? DEFAULT_CONFIG,
      loading: false,
    });
  },

  saveConfig: async (config) => {
    const normalizedConfig = normalizeConfig(config);

    try {
      const response = await fetch('/api/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          config: normalizedConfig,
        }),
      });

      if (response.ok) {
        set({ config: normalizedConfig });
        storeConfig(normalizedConfig);
        return;
      }

      console.error(
        'Failed to save config via API:',
        response.status,
        response.statusText
      );
    } catch (error) {
      console.error('Failed to save config via API:', error);
    }

    // Keep the dashboard usable if the API is temporarily unavailable.
    storeConfig(normalizedConfig);
    set({ config: normalizedConfig });
  },

  resetConfig: () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(CONFIG_STORAGE_KEY);
        localStorage.removeItem('admin-password');
      } catch (error) {
        console.error(
          'Failed to remove stored widget config:',
          error
        );
      }
    }

    set({
      config: DEFAULT_CONFIG,
      loading: false,
    });
  },
}));
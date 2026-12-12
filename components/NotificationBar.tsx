'use client';

import { useEffect, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import { BellRing, Bot, MessageCircle, X } from 'lucide-react';

const NOTIFICATION_DEBOUNCE_MS = 30000; // 30 seconds
const AUTO_DISMISS_MS = 5000; // 5 seconds

export default function NotificationBar() {
  const lastNotificationTime = useRef(0);
  const pendingCount = useRef(0);
  const toastIdRef = useRef<string | null>(null);

  const dismissNotification = useCallback((toastId: string) => {
    toast.dismiss(toastId);
    toastIdRef.current = null;
    pendingCount.current = 0;
  }, []);

  const showNotification = useCallback(
    ({
      title,
      description,
      isUserMessage,
      existingToastId,
    }: {
      title: string;
      description: string;
      isUserMessage: boolean;
      existingToastId?: string;
    }) => {
      return toast.custom(
        (t) => (
          <div
            className={`pointer-events-auto flex w-[calc(100vw-2rem)] max-w-[400px] items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/95 px-4 py-3.5 text-white shadow-2xl shadow-black/40 backdrop-blur-xl transition-all duration-300 ${
              t.visible
                ? 'translate-y-0 opacity-100'
                : 'translate-y-2 opacity-0'
            }`}
            role="status"
            aria-live="polite"
          >
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-lg shadow-cyan-500/20">
              {isUserMessage ? (
                <MessageCircle className="h-5 w-5" />
              ) : (
                <Bot className="h-5 w-5" />
              )}

              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-slate-900 bg-emerald-400">
                <BellRing className="h-2.5 w-2.5 text-slate-950" />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">
                {title}
              </p>
              <p className="mt-0.5 truncate text-xs leading-5 text-slate-400">
                {description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => dismissNotification(t.id)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              aria-label="Dismiss notification"
              title="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ),
        {
          duration: AUTO_DISMISS_MS,
          id: existingToastId,
          position: 'bottom-right',
        }
      );
    },
    [dismissNotification]
  );

  const debouncedNotify = useCallback(
    (userMessage?: string, aiResponse?: string) => {
      const now = Date.now();
      const timeSinceLastNotification = now - lastNotificationTime.current;

      pendingCount.current += 1;

      if (timeSinceLastNotification < NOTIFICATION_DEBOUNCE_MS) {
        if (toastIdRef.current) {
          const existingToastId = toastIdRef.current;

          toast.dismiss(existingToastId);

          toastIdRef.current = showNotification({
            title: userMessage ? 'New messages' : 'New responses',
            description: `${pendingCount.current} new update${
              pendingCount.current !== 1 ? 's' : ''
            }`,
            isUserMessage: Boolean(userMessage),
            existingToastId,
          });
        }

        return;
      }

      lastNotificationTime.current = now;
      pendingCount.current = 1;

      if (toastIdRef.current) {
        toast.dismiss(toastIdRef.current);
      }

      toastIdRef.current = showNotification({
        title: userMessage ? 'New message received' : 'New AI response',
        description:
          userMessage ||
          (aiResponse ? 'The AI assistant has responded.' : 'New chat activity.'),
        isUserMessage: Boolean(userMessage),
      });
    },
    [showNotification]
  );

  useEffect(() => {
    const handleNewMessage = (event: CustomEvent) => {
      const { userMessage, aiResponse } = event.detail || {};
      debouncedNotify(userMessage, aiResponse);
    };

    window.addEventListener(
      'chat-new-message',
      handleNewMessage as EventListener
    );

    return () => {
      window.removeEventListener(
        'chat-new-message',
        handleNewMessage as EventListener
      );
    };
  }, [debouncedNotify]);

  return null;
}
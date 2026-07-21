'use client';

import { useEffect, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useConfigStore } from '@/lib/store';

const NOTIFICATION_DEBOUNCE_MS = 30000; // 30 seconds
const AUTO_DISMISS_MS = 5000; // 5 seconds

export default function NotificationBar() {
  const { config } = useConfigStore();
  const lastNotificationTime = useRef(0);
  const pendingCount = useRef(0);
  const toastIdRef = useRef<string | null>(null);

  const debouncedNotify = useCallback((userMessage?: string, aiResponse?: string) => {
    const now = Date.now();
    const timeSinceLastNotif = now - lastNotificationTime.current;

    // Increment pending count for badge display
    pendingCount.current += 1;

    if (timeSinceLastNotif < NOTIFICATION_DEBOUNCE_MS) {
      // Within debounce window - just update the existing toast with new count
      if (toastIdRef.current) {
        const label = userMessage ? 'New messages' : 'New responses';
        toast.dismiss(toastIdRef.current);
        toastIdRef.current = toast.custom(
          (t) => (
            <div
              className={`flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-lg border border-gray-200 transition-all ${
                t.visible ? 'animate-enter' : 'animate-leave'
              }`}
              style={{ minWidth: '300px', maxWidth: '400px' }}
            >
              <span className="text-xl">🔔</span>
              <div className="flex-1">
                <p className="text-xs font-semibold text-gray-800">
                  {label}
                </p>
                <p className="text-xs text-gray-500">
                  {pendingCount.current} new update{pendingCount.current !== 1 ? 's' : ''}
                </p>
              </div>
              <button
                onClick={() => {
                  toast.dismiss(t.id);
                  toastIdRef.current = null;
                  pendingCount.current = 0;
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
          ),
          {
            duration: AUTO_DISMISS_MS,
            id: toastIdRef.current || undefined,
          }
        );
      }
      return;
    }

    // Debounce window passed - show fresh notification
    lastNotificationTime.current = now;
    pendingCount.current = 1;

    // Dismiss any existing toast first
    if (toastIdRef.current) {
      toast.dismiss(toastIdRef.current);
    }

    const toastId = toast.custom(
      (t) => (
        <div
          className={`flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-lg border border-gray-200 transition-all ${
            t.visible ? 'animate-enter' : 'animate-leave'
          }`}
          style={{ minWidth: '300px', maxWidth: '400px' }}
        >
          <span className="text-xl">🔔</span>
          <div className="flex-1">
            <p className="text-xs font-semibold text-gray-800">
              {userMessage ? 'New message received' : 'New response'}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {userMessage || (aiResponse ? 'AI has responded' : '')}
            </p>
          </div>
          <button
            onClick={() => {
              toast.dismiss(t.id);
              toastIdRef.current = null;
              pendingCount.current = 0;
            }}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
      ),
      {
        duration: AUTO_DISMISS_MS,
      }
    );

    toastIdRef.current = toastId;
  }, []);

  useEffect(() => {
    const handleNewMessage = (event: CustomEvent) => {
      const { userMessage, aiResponse } = event.detail || {};
      debouncedNotify(userMessage, aiResponse);
    };

    window.addEventListener('chat-new-message', handleNewMessage as EventListener);
    return () => {
      window.removeEventListener('chat-new-message', handleNewMessage as EventListener);
    };
  }, [debouncedNotify]);

  return null; // This component doesn't render anything itself; it just manages toasts
}
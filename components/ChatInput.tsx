'use client';

import { useEffect, useRef } from 'react';
import { ArrowUp, LoaderCircle } from 'lucide-react';

interface Props {
  input: string;
  handleInputChange: (
    event:
      | React.ChangeEvent<HTMLTextAreaElement>
      | React.ChangeEvent<HTMLInputElement>
  ) => void;
  handleSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
}

const MAX_MESSAGE_LENGTH = 1000;

export default function ChatInput({
  input,
  handleInputChange,
  handleSubmit,
  isLoading,
}: Props) {
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isLoading) {
      inputRef.current?.focus();
    }
  }, [isLoading]);

  useEffect(() => {
    const textarea = inputRef.current;
    if (!textarea) return;

    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
  }, [input]);

  const onKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();

      if (input.trim() && !isLoading) {
        event.currentTarget.closest('form')?.requestSubmit();
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-gray-200 bg-white p-4"
    >
      <div className="flex items-end gap-2">
        <label htmlFor="chat-message" className="sr-only">
          Type your message
        </label>

        <textarea
          ref={inputRef}
          id="chat-message"
          value={input}
          onChange={handleInputChange}
          onKeyDown={onKeyDown}
          placeholder="Type your message..."
          disabled={isLoading}
          rows={1}
          maxLength={MAX_MESSAGE_LENGTH}
          autoComplete="off"
          className="max-h-[120px] min-h-[42px] flex-1 resize-none overflow-y-auto rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 outline-none transition-colors placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          aria-label="Send message"
          title="Send message"
          className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition-all hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-blue-600"
        >
          {isLoading ? (
            <LoaderCircle className="h-5 w-5 animate-spin" />
          ) : (
            <ArrowUp className="h-5 w-5" strokeWidth={2.2} />
          )}
        </button>
      </div>

      <p className="mt-1 text-right text-[10px] text-gray-400">
        {input.length}/{MAX_MESSAGE_LENGTH} · Enter to send · Shift + Enter for a new line
      </p>
    </form>
  );
}

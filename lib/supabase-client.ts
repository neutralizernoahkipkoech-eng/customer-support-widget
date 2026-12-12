import { createBrowserClient } from '@supabase/ssr';

type BrowserSupabaseClient = ReturnType<
  typeof createBrowserClient
>;

let browserClient: BrowserSupabaseClient | undefined;

export function createClient(): BrowserSupabaseClient {
  if (browserClient) {
    return browserClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL environment variable.'
    );
  }

  if (!supabaseAnonKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable.'
    );
  }

  browserClient = createBrowserClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      global: {
        headers: {
          'x-application-name': 'SupportWidget AI',
        },
      },
    }
  );

  return browserClient;
}
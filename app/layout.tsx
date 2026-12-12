import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import NotificationBar from '@/components/NotificationBar';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  'https://customer-support-widget.netlify.app'
).replace(/\/$/, '');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: 'SupportWidget AI | AI Customer Support System',
    template: '%s | SupportWidget AI',
  },

  description:
    'Add a professional AI customer-support assistant to your website. Answer customer questions instantly, capture leads, receive email notifications and manage conversations from a secure admin dashboard.',

  applicationName: 'SupportWidget AI',

  authors: [
    {
      name: 'Noah Kipkoech',
    },
  ],

  creator: 'Noah Kipkoech',
  publisher: 'SupportWidget AI',

  keywords: [
    'AI customer support',
    'AI chat widget',
    'customer support widget',
    'website chatbot',
    'AI business assistant',
    'lead capture chatbot',
    'customer support automation',
    'admin dashboard',
    'Kenya AI chatbot',
    'business website chatbot',
  ],

  category: 'Business Software',

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },

  alternates: {
    canonical: '/',
  },

  openGraph: {
    type: 'website',
    locale: 'en_KE',
    url: siteUrl,
    siteName: 'SupportWidget AI',
    title: 'SupportWidget AI | Turn Website Visitors into Customers',
    description:
      'A professional AI customer-support system that answers questions instantly, captures enquiries and helps businesses follow up faster.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?q=80&w=1200&auto=format&fit=crop',
        width: 1200,
        height: 630,
        alt: 'SupportWidget AI customer support system',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'SupportWidget AI | AI Customer Support System',
    description:
      'Answer customers instantly, capture leads and manage enquiries from one secure dashboard.',
    images: [
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?q=80&w=1200&auto=format&fit=crop',
    ],
  },

  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#020617',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-slate-950 font-sans text-white antialiased`}
      >
        {children}

        <Toaster
          position="bottom-right"
          reverseOrder={false}
          gutter={10}
          containerStyle={{
            bottom: 24,
            right: 24,
            zIndex: 9999,
          }}
          toastOptions={{
            duration: 4000,
            style: {
              background: '#0f172a',
              color: '#f8fafc',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '14px',
              padding: '14px 16px',
              boxShadow: '0 20px 45px rgba(0, 0, 0, 0.45)',
              fontSize: '14px',
              fontWeight: 500,
            },
            success: {
              duration: 4000,
              iconTheme: {
                primary: '#22d3ee',
                secondary: '#020617',
              },
            },
            error: {
              duration: 5000,
              iconTheme: {
                primary: '#f87171',
                secondary: '#020617',
              },
            },
            loading: {
              iconTheme: {
                primary: '#22d3ee',
                secondary: '#0f172a',
              },
            },
          }}
        />

        <NotificationBar />
      </body>
    </html>
  );
}
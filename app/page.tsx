'use client';

import Image from 'next/image';
import EmbeddedChat from '@/components/EmbeddedChat';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <header className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
          <nav className="mb-12 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20 text-sm font-bold">
                CS
              </div>
              <span className="text-lg font-semibold">Customer Support Widget</span>
            </div>
            <a
              href="/admin/dashboard"
              className="rounded-lg bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              Admin Dashboard
            </a>
          </nav>

          <div className="text-center">
            <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
              AI-Powered Customer Support
            </h1>
            <p className="mx-auto mb-8 max-w-2xl text-lg text-blue-100">
              A professional, embeddable customer support widget powered by Claude AI.
              Click the chat bubble in the bottom-right corner to try it out.
            </p>
            <div className="flex items-center justify-center gap-4">
              <span className="flex items-center gap-2 rounded-full bg-green-500/20 px-4 py-2 text-sm">
                <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                AI Assistant Online
              </span>
              <span className="flex items-center gap-2 rounded-full bg-blue-500/20 px-4 py-2 text-sm">
                Powered by Claude AI
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="flex-1 bg-gray-50 py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-12 text-center text-2xl font-bold text-gray-800">
            Features
          </h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: 'AI-Powered Responses',
                description: 'Intelligent conversations powered by Anthropic Claude AI',
                image: '/images/features/ai-responses.svg',
              },
              {
                title: 'Customizable Widget',
                description: 'Match your brand with custom colors, logo, and messages',
                image: '/images/features/customizable-widget.svg',
              },
              {
                title: 'Real-time Streaming',
                description: 'Get AI responses streamed in real-time for a smooth experience',
                image: '/images/features/real-time-streaming.svg',
              },
              {
                title: 'Admin Dashboard',
                description: 'Full control over widget configuration and AI personality',
                image: '/images/features/admin-dashboard.svg',
              },
              {
                title: 'Knowledge Base',
                description: 'Upload FAQs and let AI answer from your custom knowledge base',
                image: '/images/features/knowledge-base.svg',
              },
              {
                title: 'Easy Embedding',
                description: 'Add to any website with a simple script tag',
                image: '/images/features/easy-embedding.svg',
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
              >
                <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
                  <Image
                    src={feature.image}
                    alt={feature.title}
                    width={600}
                    height={400}
                    unoptimized
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <h3 className="mb-1 text-sm font-semibold text-gray-800 transition-colors duration-300 group-hover:text-blue-600">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-500">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-6">
        <div className="mx-auto max-w-5xl px-4 text-center text-sm text-gray-500 sm:px-6 lg:px-8">
          <p>Customer Support Widget &mdash; Built with Next.js, TypeScript, Tailwind CSS & Claude AI</p>
        </div>
      </footer>

      {/* Floating Chat Widget */}
      <EmbeddedChat />
    </div>
  );
}
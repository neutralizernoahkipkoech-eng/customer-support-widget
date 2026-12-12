'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Code2,
  Copy,
  Database,
  Globe2,
  GraduationCap,
  HeartPulse,
  Hotel,
  LayoutDashboard,
  Mail,
  Menu,
  MessageCircle,
  Palette,
  Plane,
  Scissors,
  ShieldCheck,
  Sparkles,
  Store,
  X,
  Zap,
} from 'lucide-react';
import EmbeddedChat from '@/components/EmbeddedChat';

const whatsappNumber = '254724304733';

const features = [
  {
    icon: Bot,
    title: 'AI-Powered Responses',
    description:
      'Answer common customer questions instantly using your business information, services, prices, opening hours and policies.',
    image:
      'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: Palette,
    title: 'Customizable Widget',
    description:
      'Match your brand with custom colours, welcome messages, business name and a professional chat experience.',
    image:
      'https://images.unsplash.com/photo-1551650975-87deedd944c3?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: Zap,
    title: 'Real-Time Streaming',
    description:
      'Customers see responses appear smoothly in real time instead of waiting for one long message to load.',
    image:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: LayoutDashboard,
    title: 'Admin Dashboard',
    description:
      'Manage widget settings, AI personality, business knowledge and customer conversations from one secure dashboard.',
    image:
      'https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: Database,
    title: 'Knowledge Base',
    description:
      'Add FAQs and business details so the assistant answers from your approved information instead of guessing.',
    image:
      'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: Code2,
    title: 'Easy Embedding',
    description:
      'Add the support widget to an existing website without rebuilding the whole site or disturbing your current pages.',
    image:
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200&auto=format&fit=crop',
  },
];

const benefits = [
  {
    icon: Clock3,
    title: 'Support customers 24/7',
    description:
      'Answer enquiries at night, on weekends and during busy hours, even when your team is offline.',
    image:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: BellRing,
    title: 'Never miss a lead',
    description:
      'Capture customer questions and receive notifications so valuable enquiries do not disappear.',
    image:
      'https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: BarChart3,
    title: 'Understand your customers',
    description:
      'Review conversation history to see what customers ask most and where your business can improve.',
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: ShieldCheck,
    title: 'Secure and controlled',
    description:
      'Protected admin access, controlled business knowledge and careful handling of customer conversations.',
    image:
      'https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=1200&auto=format&fit=crop',
  },
];

const steps = [
  {
    number: '01',
    title: 'Tell us about your business',
    description:
      'We collect your services, prices, opening hours, location, policies and frequently asked questions.',
    image:
      'https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1200&auto=format&fit=crop',
  },
  {
    number: '02',
    title: 'We configure your assistant',
    description:
      'Your AI assistant is trained on your business information and customised to match your brand.',
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=1200&auto=format&fit=crop',
  },
  {
    number: '03',
    title: 'Add it to your website',
    description:
      'The chat widget is embedded on your website and tested on phones, tablets and computers.',
    image:
      'https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=1200&auto=format&fit=crop',
  },
  {
    number: '04',
    title: 'Receive and manage enquiries',
    description:
      'Customers chat instantly while you receive notifications and review conversations in the dashboard.',
    image:
      'https://images.unsplash.com/photo-1553877522-43269d4ea984?q=80&w=1200&auto=format&fit=crop',
  },
];

const industries = [
  {
    icon: Hotel,
    title: 'Hotels & Lodges',
    description: 'Rooms, amenities, prices and booking enquiries.',
    image:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: Building2,
    title: 'Real Estate',
    description: 'Property details, locations, prices and viewing requests.',
    image:
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: HeartPulse,
    title: 'Clinics',
    description: 'Services, opening hours, location and appointment enquiries.',
    image:
      'https://images.unsplash.com/photo-1629909613654-28e377c37b09?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: GraduationCap,
    title: 'Schools',
    description: 'Admissions, programmes, fees and parent questions.',
    image:
      'https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: Plane,
    title: 'Tour Companies',
    description: 'Tour packages, destinations, prices and booking questions.',
    image:
      'https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: Scissors,
    title: 'Salons & Spas',
    description: 'Services, price lists, offers and appointment requests.',
    image:
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: Store,
    title: 'Shops & E-commerce',
    description: 'Products, delivery, payment and order questions.',
    image:
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1200&auto=format&fit=crop',
  },
  {
    icon: Globe2,
    title: 'Service Businesses',
    description: 'Quotes, service areas, availability and customer support.',
    image:
      'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=1200&auto=format&fit=crop',
  },
];

const plans = [
  {
    name: 'Starter',
    description: 'For small businesses that need instant answers on their website.',
    features: [
      'AI chat widget',
      'Business knowledge base',
      'Custom welcome message',
      'Mobile-friendly design',
      'Email enquiry notifications',
    ],
    highlighted: false,
  },
  {
    name: 'Business',
    description: 'For growing businesses that want lead capture and conversation management.',
    features: [
      'Everything in Starter',
      'Secure admin dashboard',
      'Conversation history',
      'Custom brand colours',
      'Lead capture',
      'Priority setup support',
    ],
    highlighted: true,
  },
  {
    name: 'Custom',
    description: 'For businesses that need integrations or a fully custom support system.',
    features: [
      'Everything in Business',
      'CRM or API integrations',
      'Custom workflows',
      'Advanced reporting',
      'Ongoing improvements',
    ],
    highlighted: false,
  },
];

const faqs = [
  {
    question: 'Can the AI answer questions about my business?',
    answer:
      'Yes. We configure it with your services, prices, opening hours, location, policies and frequently asked questions so it answers using your approved business information.',
  },
  {
    question: 'Can it be added to my existing website?',
    answer:
      'Yes. The widget can be embedded into most existing websites without rebuilding the whole website.',
  },
  {
    question: 'Will I know when a customer sends an enquiry?',
    answer:
      'Yes. The system can notify you by email and store the conversation in the admin dashboard for follow-up.',
  },
  {
    question: 'Can I update the information later?',
    answer:
      'Yes. Business information and frequently asked questions can be updated through the dashboard or with support from us.',
  },
  {
    question: 'What happens when the AI does not know an answer?',
    answer:
      'The assistant can politely ask the customer to leave their contact details or continue the conversation on WhatsApp so your team can help directly.',
  },
];

const embedCode = `<script src="https://customer-support-widget.netlify.app/widget.js" async></script>`;

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const copyEmbedCode = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="#" className="flex items-center gap-3" aria-label="Customer Support Widget home">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400 font-black text-slate-950">
              CS
            </span>
            <span>
              <span className="block font-bold leading-tight">SupportWidget AI</span>
              <span className="block text-xs text-slate-400">AI Customer Support System</span>
            </span>
          </a>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-300 lg:flex">
            <a href="#features" className="transition hover:text-cyan-300">Features</a>
            <a href="#how-it-works" className="transition hover:text-cyan-300">How It Works</a>
            <a href="#industries" className="transition hover:text-cyan-300">Industries</a>
            <a href="#pricing" className="transition hover:text-cyan-300">Pricing</a>
            <a href="#faq" className="transition hover:text-cyan-300">FAQ</a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="/admin/dashboard"
              className="hidden rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold transition hover:border-cyan-300 hover:text-cyan-300 sm:inline-flex"
            >
              Admin Dashboard
            </a>
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                'Hi Noah, I am interested in the AI Customer Support System for my business.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-full bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 md:inline-flex"
            >
              Get Started
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 lg:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-white/10 bg-slate-950 px-5 py-5 lg:hidden">
            <div className="flex flex-col gap-2 font-medium">
              <a onClick={closeMenu} href="#features" className="rounded-lg px-3 py-3 hover:bg-white/5">Features</a>
              <a onClick={closeMenu} href="#how-it-works" className="rounded-lg px-3 py-3 hover:bg-white/5">How It Works</a>
              <a onClick={closeMenu} href="#industries" className="rounded-lg px-3 py-3 hover:bg-white/5">Industries</a>
              <a onClick={closeMenu} href="#pricing" className="rounded-lg px-3 py-3 hover:bg-white/5">Pricing</a>
              <a onClick={closeMenu} href="#faq" className="rounded-lg px-3 py-3 hover:bg-white/5">FAQ</a>
              <a onClick={closeMenu} href="/admin/dashboard" className="rounded-lg px-3 py-3 hover:bg-white/5">Admin Dashboard</a>
              <a
                onClick={closeMenu}
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                  'Hi Noah, I am interested in the AI Customer Support System for my business.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 rounded-xl bg-cyan-400 px-5 py-3 text-center font-bold text-slate-950"
              >
                Get Started on WhatsApp
              </a>
            </div>
          </nav>
        )}
      </header>

      <main>
        <section className="relative overflow-hidden px-5 pb-24 pt-36 sm:px-8 lg:pb-32 lg:pt-44">
          <div className="absolute left-1/2 top-0 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-cyan-500/20 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-cyan-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                AI Assistant Online
              </div>

              <h1 className="max-w-3xl text-5xl font-black leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
                Turn website visitors into{' '}
                <span className="text-cyan-300">customers, automatically.</span>
              </h1>

              <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl">
                Add a professional AI customer-support assistant to your website.
                It answers questions instantly, captures enquiries, notifies you
                by email and stores every conversation in a secure dashboard.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href="#demo"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-400 px-7 py-3.5 font-bold text-slate-950 transition hover:-translate-y-0.5 hover:bg-cyan-300"
                >
                  Try the Live Demo <ArrowRight size={18} />
                </a>
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                    'Hi Noah, I want an AI customer support widget for my business website.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 font-bold text-white transition hover:-translate-y-0.5 hover:bg-emerald-400"
                >
                  <MessageCircle size={19} /> Chat on WhatsApp
                </a>
                <a
                  href="/admin/dashboard"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-7 py-3.5 font-semibold transition hover:border-cyan-300 hover:text-cyan-300"
                >
                  <LayoutDashboard size={18} /> View Dashboard
                </a>
              </div>

              <div className="mt-10 grid max-w-xl grid-cols-3 gap-4">
                <div>
                  <p className="text-2xl font-black text-white">24/7</p>
                  <p className="mt-1 text-xs leading-5 text-slate-400">Customer support</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-white">Instant</p>
                  <p className="mt-1 text-xs leading-5 text-slate-400">AI responses</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-white">Secure</p>
                  <p className="mt-1 text-xs leading-5 text-slate-400">Admin dashboard</p>
                </div>
              </div>
            </div>

            <div id="demo" className="relative scroll-mt-28">
              <div className="absolute -inset-6 rounded-[2rem] bg-cyan-400/10 blur-3xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900 shadow-2xl shadow-black/50">
                <div className="relative h-44 overflow-hidden">
                  <Image
                    src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?q=80&w=1200&auto=format&fit=crop"
                    alt="Professional customer support team"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/35 to-transparent" />
                  <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
                        Live product preview
                      </p>
                      <p className="mt-1 text-xl font-black">Professional support, powered by AI</p>
                    </div>
                    <Sparkles className="shrink-0 text-cyan-300" size={22} />
                  </div>
                </div>

                <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400 text-slate-950">
                      <Bot size={21} />
                    </span>
                    <div>
                      <p className="font-bold">Business Assistant</p>
                      <p className="flex items-center gap-1.5 text-xs text-emerald-300">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" /> Online now
                      </p>
                    </div>
                  </div>
                  <Sparkles className="text-cyan-300" size={20} />
                </div>

                <div className="space-y-4 p-6">
                  <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-white/10 p-4 text-sm leading-6 text-slate-200">
                    Hello, welcome. How can I help you today?
                  </div>
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-cyan-400 p-4 text-sm font-medium leading-6 text-slate-950">
                    What services do you offer and how much do they cost?
                  </div>
                  <div className="max-w-[90%] rounded-2xl rounded-bl-md bg-white/10 p-4 text-sm leading-6 text-slate-200">
                    We offer AI customer support, business dashboards, API
                    integrations and professional websites. Tell me about your
                    business and I will recommend the best option.
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {['View services', 'Request a quote', 'Talk to a human'].map((item) => (
                      <span key={item} className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold text-cyan-200">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/10 p-4">
                  <div className="flex items-center gap-3 rounded-full border border-white/10 bg-slate-950 px-4 py-3 text-sm text-slate-400">
                    <MessageCircle size={18} className="text-cyan-300" />
                    Use the chat bubble at the bottom-right to try the real assistant
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-white/10 bg-white/[0.03] py-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-3 px-5 sm:px-8">
            {['Instant Answers', 'Lead Capture', 'Email Notifications', 'Conversation History', 'Admin Dashboard', 'Easy Embedding'].map((item) => (
              <span key={item} className="rounded-full border border-white/10 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-200">
                {item}
              </span>
            ))}
          </div>
        </section>

        <section id="features" className="scroll-mt-24 py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">Features</p>
            <div className="mt-4 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <h2 className="max-w-2xl text-4xl font-black tracking-tight sm:text-5xl">
                Everything your business needs to respond faster
              </h2>
              <p className="max-w-xl leading-7 text-slate-400">
                A complete customer-support system, not just a chat bubble.
                Answer questions, capture leads and manage conversations from
                one place.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article key={feature.title} className="group overflow-hidden rounded-3xl border border-white/10 bg-slate-900 transition hover:-translate-y-1 hover:border-cyan-300/50">
                    <div className="relative h-44 overflow-hidden bg-slate-800">
                      <Image
                        src={feature.image}
                        alt={feature.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
                      <div className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400 text-slate-950 shadow-lg">
                        <Icon size={22} />
                      </div>
                    </div>
                    <div className="p-7">
                      <h3 className="text-xl font-bold">{feature.title}</h3>
                      <p className="mt-3 leading-7 text-slate-400">{feature.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-y border-white/10 bg-white/[0.03] py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">Business benefits</p>
            <h2 className="mt-4 max-w-2xl text-4xl font-black tracking-tight sm:text-5xl">
              Stop losing customers because replies came too late
            </h2>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {benefits.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <article key={benefit.title} className="group overflow-hidden rounded-3xl border border-white/10 bg-slate-900 transition hover:-translate-y-1 hover:border-cyan-300/50">
                    <div className="relative h-40 overflow-hidden">
                      <Image
                        src={benefit.image}
                        alt={benefit.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
                      <div className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400 text-slate-950 shadow-lg">
                        <Icon size={22} />
                      </div>
                    </div>
                    <div className="p-7">
                      <h3 className="text-xl font-bold">{benefit.title}</h3>
                      <p className="mt-3 leading-7 text-slate-400">{benefit.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-24 py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">How it works</p>
            <h2 className="mt-4 max-w-2xl text-4xl font-black tracking-tight sm:text-5xl">
              From setup to customer enquiries in four steps
            </h2>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step) => (
                <article key={step.number} className="group overflow-hidden rounded-3xl border border-white/10 bg-slate-900 transition hover:-translate-y-1 hover:border-cyan-300/50">
                  <div className="relative h-40 overflow-hidden">
                    <Image
                      src={step.image}
                      alt={step.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
                    <span className="absolute bottom-4 left-4 rounded-full bg-cyan-400 px-3 py-1.5 text-xs font-black tracking-[0.18em] text-slate-950">
                      STEP {step.number}
                    </span>
                  </div>
                  <div className="p-7">
                    <h3 className="text-xl font-bold">{step.title}</h3>
                    <p className="mt-3 leading-7 text-slate-400">{step.description}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-10 rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                <div>
                  <h3 className="text-2xl font-bold">Easy website embedding</h3>
                  <p className="mt-2 max-w-2xl leading-7 text-slate-400">
                    The widget is designed to be added to an existing website
                    with a simple embed code after setup and configuration.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={copyEmbedCode}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-400 px-6 py-3 font-bold text-slate-950 transition hover:bg-cyan-300"
                >
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                  {copied ? 'Copied' : 'Copy Embed Code'}
                </button>
              </div>
              <code className="mt-6 block overflow-x-auto rounded-2xl bg-slate-950 p-4 text-sm text-cyan-200">
                {embedCode}
              </code>
            </div>
          </div>
        </section>

        <section id="industries" className="scroll-mt-24 border-y border-white/10 bg-white/[0.03] py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">Industries</p>
            <div className="mt-4 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <h2 className="max-w-2xl text-4xl font-black tracking-tight sm:text-5xl">
                Built for businesses that receive customer enquiries
              </h2>
              <p className="max-w-xl leading-7 text-slate-400">
                Configure the assistant around your services, prices, location
                and customer questions.
              </p>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {industries.map((industry) => {
                const Icon = industry.icon;
                return (
                  <article key={industry.title} className="group overflow-hidden rounded-3xl border border-white/10 bg-slate-900 transition hover:-translate-y-1 hover:border-cyan-300/50">
                    <div className="relative h-40 overflow-hidden">
                      <Image
                        src={industry.image}
                        alt={industry.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
                      <div className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400 text-slate-950 shadow-lg">
                        <Icon size={22} />
                      </div>
                    </div>
                    <div className="p-7">
                      <h3 className="text-lg font-bold">{industry.title}</h3>
                      <p className="mt-2 leading-7 text-slate-400">{industry.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="pricing" className="scroll-mt-24 py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <p className="text-center text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">Packages</p>
            <h2 className="mx-auto mt-4 max-w-2xl text-center text-4xl font-black tracking-tight sm:text-5xl">
              Choose the support system your business needs
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-center leading-7 text-slate-400">
              Pricing depends on your website, business information and
              required integrations. Request a quote for an exact price.
            </p>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {plans.map((plan) => (
                <article
                  key={plan.name}
                  className={`rounded-3xl border p-8 transition hover:-translate-y-1 ${
                    plan.highlighted
                      ? 'border-cyan-300 bg-cyan-300 text-slate-950 shadow-2xl shadow-cyan-500/20'
                      : 'border-white/10 bg-slate-900'
                  }`}
                >
                  {plan.highlighted && (
                    <span className="rounded-full bg-slate-950 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-cyan-300">
                      Most popular
                    </span>
                  )}
                  <h3 className="mt-5 text-2xl font-black">{plan.name}</h3>
                  <p className={`mt-3 leading-7 ${plan.highlighted ? 'text-slate-700' : 'text-slate-400'}`}>
                    {plan.description}
                  </p>
                  <ul className="mt-7 space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm font-medium">
                        <CheckCircle2 size={17} className={`mt-0.5 shrink-0 ${plan.highlighted ? 'text-slate-950' : 'text-cyan-300'}`} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                      `Hi Noah, I am interested in the ${plan.name} AI Customer Support package. Please send me a quote.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 font-bold transition ${
                      plan.highlighted
                        ? 'bg-slate-950 text-white hover:bg-slate-800'
                        : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                    }`}
                  >
                    Request a Quote <ArrowRight size={17} />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-24 border-y border-white/10 bg-white/[0.03] py-24">
          <div className="mx-auto max-w-4xl px-5 sm:px-8">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">Frequently asked questions</p>
            <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">Before you get started</h2>
            <div className="mt-12 space-y-4">
              {faqs.map((faq) => (
                <details key={faq.question} className="group rounded-2xl border border-white/10 bg-slate-900 p-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
                    {faq.question}
                    <ChevronDown size={20} className="shrink-0 text-cyan-300 transition group-open:rotate-180" />
                  </summary>
                  <p className="mt-4 leading-7 text-slate-400">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="relative overflow-hidden rounded-[2rem] border border-cyan-300/30">
              <Image
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1600&auto=format&fit=crop"
                alt="Business team providing customer support"
                fill
                sizes="100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/95 via-cyan-400/85 to-blue-600/75" />
              <div className="relative max-w-3xl p-8 text-slate-950 sm:p-12">
                <p className="text-sm font-black uppercase tracking-[0.2em]">Ready to respond faster?</p>
                <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
                  Add an AI assistant to your business website
                </h2>
                <p className="mt-5 text-lg leading-8 text-slate-800">
                  Tell us about your business and we will configure an assistant
                  that answers customers, captures enquiries and helps you
                  follow up faster.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                      'Hi Noah, I want to add the AI Customer Support System to my business website.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 px-7 py-3.5 font-bold text-white transition hover:bg-slate-800"
                  >
                    <MessageCircle size={19} /> Start on WhatsApp
                  </a>
                  <a
                    href="mailto:neutralizernoahkipkoech@gmail.com?subject=AI%20Customer%20Support%20System%20Enquiry"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-950/25 bg-white/20 px-7 py-3.5 font-bold transition hover:bg-white/35"
                  >
                    <Mail size={18} /> Email Us
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center text-sm text-slate-400 md:flex-row md:text-left">
          <div>
            <p className="font-bold text-white">SupportWidget AI</p>
            <p className="mt-1">AI customer support, lead capture and conversation management.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-5 font-semibold">
            <a href="#features" className="transition hover:text-cyan-300">Features</a>
            <a href="#pricing" className="transition hover:text-cyan-300">Pricing</a>
            <a href="/admin/dashboard" className="transition hover:text-cyan-300">Admin Dashboard</a>
            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-cyan-300"
            >
              WhatsApp
            </a>
          </div>
          <p>© {new Date().getFullYear()} Noah Kipkoech</p>
        </div>
      </footer>

      <EmbeddedChat />
    </div>
  );
}
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bot,
  Building2,
  Check,
  Download,
  Eye,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Mail,
  Palette,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useConfigStore } from '@/lib/store';
import { WidgetConfig } from '@/lib/types';
import WidgetPreview from './WidgetPreview';

type DashboardTab = 'general' | 'ai' | 'widget' | 'admin';

const tabs: Array<{
  id: DashboardTab;
  label: string;
  icon: typeof Settings;
}> = [
  { id: 'general', label: 'General', icon: Building2 },
  { id: 'ai', label: 'AI Settings', icon: Bot },
  { id: 'widget', label: 'Widget', icon: Palette },
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
];

const inputClass =
  'w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white shadow-inner outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10';

const labelClass = 'mb-2 block text-sm font-semibold text-slate-200';

const helpClass = 'mt-2 text-xs leading-5 text-slate-500';

export default function AdminDashboard() {
  const router = useRouter();
  const { config, saveConfig, resetConfig } = useConfigStore();

  const [localConfig, setLocalConfig] = useState<WidgetConfig>(config);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<DashboardTab>('general');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminEmailSaved, setAdminEmailSaved] = useState(false);
  const [loadingEmail, setLoadingEmail] = useState(false);

  useEffect(() => {
    setLocalConfig(config);

    fetch('/api/config')
      .then((res) => res.json())
      .then((data) => {
        if (data.admin_email) {
          setAdminEmail(data.admin_email);
        }
      })
      .catch(console.error);
  }, [config]);

  const handleSave = () => {
    saveConfig(localConfig);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(localConfig, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'widget-config.json';
    link.click();

    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';

    input.onchange = (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];

      if (!file) return;

      const reader = new FileReader();

      reader.onload = (readerEvent) => {
        try {
          const imported = JSON.parse(
            readerEvent.target?.result as string
          ) as WidgetConfig;

          setLocalConfig(imported);
          saveConfig(imported);
        } catch {
          alert('Invalid JSON file');
        }
      };

      reader.readAsText(file);
    };

    input.click();
  };

  const handleSaveAdminEmail = async () => {
    setLoadingEmail(true);

    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_email: adminEmail }),
      });

      if (res.ok) {
        setAdminEmailSaved(true);
        window.setTimeout(() => setAdminEmailSaved(false), 2000);
      }
    } catch (err) {
      console.error('Failed to save admin email:', err);
    } finally {
      setLoadingEmail(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (err) {
      console.error('[AdminDashboard] Sign out error:', err);
    }

    localStorage.removeItem('admin-email');
    router.push('/admin/login');
    router.refresh();
  };

  const updateField = <K extends keyof WidgetConfig>(
    key: K,
    value: WidgetConfig[K]
  ) => {
    setLocalConfig((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-96 bg-cyan-500/10 blur-3xl" />

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 font-black text-white shadow-lg shadow-cyan-500/25">
              CS
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-base font-black tracking-tight sm:text-lg">
                SupportWidget AI Admin
              </h1>
              <p className="truncate text-xs text-slate-400">
                Configure your AI customer-support system
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 md:inline-flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              System online
            </span>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-red-400/50 hover:bg-red-400/10 hover:text-red-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-400/10"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-7xl animate-dashboard-enter px-4 py-8 sm:px-6 lg:px-8">
        {/* Dashboard heading */}
        <section className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-cyan-300">
              <LayoutDashboard className="h-3.5 w-3.5" />
              Admin Dashboard
            </p>

            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              Manage your AI assistant
            </h2>

            <p className="mt-2 max-w-2xl leading-7 text-slate-400">
              Update your business information, AI knowledge, widget appearance
              and notification settings from one secure place.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-center">
              <p className="text-lg font-black text-cyan-300">24/7</p>
              <p className="text-[11px] text-slate-500">Support</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-center">
              <p className="text-lg font-black text-cyan-300">AI</p>
              <p className="text-[11px] text-slate-500">Assistant</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-center">
              <p className="text-lg font-black text-emerald-300">Live</p>
              <p className="text-[11px] text-slate-500">Preview</p>
            </div>
          </div>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* Main form */}
          <section className="lg:col-span-2">
            {/* Tabs */}
            <div className="mb-6 grid grid-cols-2 gap-2 rounded-3xl border border-white/10 bg-slate-900/80 p-2 shadow-xl shadow-black/20 sm:grid-cols-4">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/20 ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-400 to-blue-600 text-white shadow-lg shadow-cyan-500/20'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                    aria-pressed={isActive}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-5 shadow-2xl shadow-black/25 backdrop-blur sm:p-7">
              {activeTab === 'general' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="flex items-center gap-2 text-xl font-black">
                      <Building2 className="h-5 w-5 text-cyan-300" />
                      General Settings
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Business identity and the first message customers see.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="business-name" className={labelClass}>
                      Business Name
                    </label>
                    <input
                      id="business-name"
                      type="text"
                      value={localConfig.businessName}
                      onChange={(event) =>
                        updateField('businessName', event.target.value)
                      }
                      className={inputClass}
                      placeholder="Your Business Name"
                    />
                  </div>

                  <div>
                    <label htmlFor="logo-url" className={labelClass}>
                      Logo URL
                    </label>
                    <input
                      id="logo-url"
                      type="url"
                      value={localConfig.logo}
                      onChange={(event) =>
                        updateField('logo', event.target.value)
                      }
                      className={inputClass}
                      placeholder="https://example.com/logo.png"
                    />
                    <p className={helpClass}>
                      Use a direct public image link for your business logo.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="welcome-message" className={labelClass}>
                      Welcome Message
                    </label>
                    <textarea
                      id="welcome-message"
                      value={localConfig.welcomeMessage}
                      onChange={(event) =>
                        updateField('welcomeMessage', event.target.value)
                      }
                      rows={3}
                      className={`${inputClass} resize-none`}
                      placeholder="Hello! How can I help you today?"
                    />
                  </div>

                  <div>
                    <label htmlFor="suggested-questions" className={labelClass}>
                      Suggested Questions
                    </label>
                    <textarea
                      id="suggested-questions"
                      value={localConfig.suggestedQuestions.join('\n')}
                      onChange={(event) =>
                        updateField(
                          'suggestedQuestions',
                          event.target.value.split('\n').filter(Boolean)
                        )
                      }
                      rows={5}
                      className={`${inputClass} resize-none`}
                      placeholder={
                        'What services do you offer?\nWhat are your business hours?\nHow can I contact support?'
                      }
                    />
                    <p className={helpClass}>
                      Enter one suggested question per line.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'ai' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="flex items-center gap-2 text-xl font-black">
                      <Bot className="h-5 w-5 text-cyan-300" />
                      AI Settings
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Control how the assistant behaves and the business
                      information it uses.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="system-prompt" className={labelClass}>
                      System Prompt
                    </label>
                    <textarea
                      id="system-prompt"
                      value={localConfig.systemPrompt}
                      onChange={(event) =>
                        updateField('systemPrompt', event.target.value)
                      }
                      rows={6}
                      className={`${inputClass} resize-none font-mono leading-6`}
                      placeholder="You are a helpful customer support assistant..."
                    />
                    <p className={helpClass}>
                      Instructions that define the assistant&apos;s role, tone
                      and behaviour.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="faq-knowledge" className={labelClass}>
                      Knowledge Base / FAQ
                    </label>
                    <textarea
                      id="faq-knowledge"
                      value={localConfig.faqKnowledge}
                      onChange={(event) =>
                        updateField('faqKnowledge', event.target.value)
                      }
                      rows={10}
                      className={`${inputClass} resize-y leading-6`}
                      placeholder={
                        'Paste your FAQ or knowledge base here...\n\nExample:\nQ: What are your hours?\nA: We are open Monday to Friday, 9am to 5pm.'
                      }
                    />
                    <p className={helpClass}>
                      Add services, prices, opening hours, location, policies
                      and frequently asked questions.
                    </p>
                  </div>

                  <div className="flex gap-3 rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-4 text-sm leading-6 text-cyan-100">
                    <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" />
                    <p>
                      Clear and complete business information helps the AI give
                      accurate answers instead of guessing.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'widget' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="flex items-center gap-2 text-xl font-black">
                      <Palette className="h-5 w-5 text-cyan-300" />
                      Widget Appearance
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Match the chat widget to your business brand colours.
                    </p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="primary-color" className={labelClass}>
                        Primary Color
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          id="primary-color"
                          type="color"
                          value={localConfig.primaryColor}
                          onChange={(event) =>
                            updateField('primaryColor', event.target.value)
                          }
                          className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-white/10 bg-slate-950 p-1"
                        />
                        <input
                          type="text"
                          value={localConfig.primaryColor}
                          onChange={(event) =>
                            updateField('primaryColor', event.target.value)
                          }
                          className={`${inputClass} font-mono uppercase`}
                          aria-label="Primary color value"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="secondary-color" className={labelClass}>
                        Secondary Color
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          id="secondary-color"
                          type="color"
                          value={localConfig.secondaryColor}
                          onChange={(event) =>
                            updateField('secondaryColor', event.target.value)
                          }
                          className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-white/10 bg-slate-950 p-1"
                        />
                        <input
                          type="text"
                          value={localConfig.secondaryColor}
                          onChange={(event) =>
                            updateField('secondaryColor', event.target.value)
                          }
                          className={`${inputClass} font-mono uppercase`}
                          aria-label="Secondary color value"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="background-color" className={labelClass}>
                      Background Color
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        id="background-color"
                        type="color"
                        value={localConfig.backgroundColor}
                        onChange={(event) =>
                          updateField('backgroundColor', event.target.value)
                        }
                        className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-white/10 bg-slate-950 p-1"
                      />
                      <input
                        type="text"
                        value={localConfig.backgroundColor}
                        onChange={(event) =>
                          updateField('backgroundColor', event.target.value)
                        }
                        className={`${inputClass} font-mono uppercase`}
                        aria-label="Background color value"
                      />
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950">
                    <div className="border-b border-white/10 px-5 py-4">
                      <h4 className="font-bold">Embed Code</h4>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Add this code to a website to embed the configured
                        widget.
                      </p>
                    </div>

                    <pre className="max-h-80 overflow-auto p-5 text-xs leading-6 text-emerald-300">
                      {`<script>
  window.widgetConfig = ${JSON.stringify(localConfig, null, 2)};
</script>
<script src="https://your-domain.com/widget.js"></script>`}
                    </pre>
                  </div>
                </div>
              )}

              {activeTab === 'admin' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="flex items-center gap-2 text-xl font-black">
                      <ShieldCheck className="h-5 w-5 text-cyan-300" />
                      Admin Settings
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Configure notifications and administrator preferences.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                        <Mail className="h-5 w-5" />
                      </div>

                      <div>
                        <h4 className="font-bold">
                          Admin Email for Notifications
                        </h4>
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Email notifications for new chat conversations will
                          be sent to this address.
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                      <input
                        type="email"
                        value={adminEmail}
                        onChange={(event) => setAdminEmail(event.target.value)}
                        className={`${inputClass} flex-1`}
                        placeholder="Enter email for notifications"
                        name="cs_widget_admin"
                        id="admin-email-174049"
                        autoComplete="off"
                        autoCapitalize="off"
                        autoCorrect="off"
                        spellCheck={false}
                      />

                      <button
                        type="button"
                        onClick={handleSaveAdminEmail}
                        disabled={loadingEmail}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {loadingEmail ? (
                          <>
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                            Saving...
                          </>
                        ) : adminEmailSaved ? (
                          <>
                            <Check className="h-4 w-4" />
                            Saved
                          </>
                        ) : (
                          <>
                            <Save className="h-4 w-4" />
                            Save Email
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-5">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                    <div>
                      <h4 className="font-bold">Password Security</h4>
                      <p className="mt-1 text-sm leading-6 text-slate-400">
                        Your admin password is securely stored in the database.
                        Use the login page to change it.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab !== 'admin' && (
                <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/20"
                  >
                    {saved ? (
                      <>
                        <Check className="h-4 w-4" />
                        Saved
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Configuration
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/50 hover:bg-cyan-300/10 hover:text-cyan-200"
                  >
                    <Download className="h-4 w-4" />
                    Export JSON
                  </button>

                  <button
                    type="button"
                    onClick={handleImport}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/50 hover:bg-cyan-300/10 hover:text-cyan-200"
                  >
                    <Upload className="h-4 w-4" />
                    Import JSON
                  </button>

                  <button
                    type="button"
                    onClick={resetConfig}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-400/30 px-4 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-400/10 sm:ml-auto"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset Defaults
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Preview panel */}
          <aside className="lg:col-span-1">
            <div className="sticky top-28 rounded-3xl border border-white/10 bg-slate-900/80 p-5 shadow-2xl shadow-black/25 backdrop-blur">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 font-black">
                    <Eye className="h-5 w-5 text-cyan-300" />
                    Live Preview
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Changes appear here before saving.
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  LIVE
                </span>
              </div>

              <WidgetPreview config={localConfig} />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
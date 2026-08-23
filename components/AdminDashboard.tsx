'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useConfigStore } from '@/lib/store';
import { WidgetConfig } from '@/lib/types';
import WidgetPreview from './WidgetPreview';

export default function AdminDashboard() {
  const router = useRouter();
  const { config, saveConfig, resetConfig } = useConfigStore();
  const [localConfig, setLocalConfig] = useState<WidgetConfig>(config);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'ai' | 'widget' | 'admin'>('general');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminEmailSaved, setAdminEmailSaved] = useState(false);
  const [loadingEmail, setLoadingEmail] = useState(false);
  useEffect(() => {
    setLocalConfig(config);
    // Fetch admin email from config API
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
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(localConfig, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'widget-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const imported = JSON.parse(event.target?.result as string) as WidgetConfig;
            setLocalConfig(imported);
            saveConfig(imported);
          } catch {
            alert('Invalid JSON file');
          }
        };
        reader.readAsText(file);
      }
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
        setTimeout(() => setAdminEmailSaved(false), 2000);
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

  const updateField = <K extends keyof WidgetConfig>(key: K, value: WidgetConfig[K]) => {
    setLocalConfig((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white transition-all duration-200 hover:scale-105">
              CS
            </div>
            <div>
              <h1 className="text-sm font-semibold text-gray-800">Widget Admin</h1>
              <p className="text-[10px] text-gray-500">Configure your support widget</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors duration-200 hover:bg-blue-50 hover:text-blue-700 active:scale-95"
          >
            Sign Out
          </button>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl animate-slide-up px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Form */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="mb-6 flex gap-1 rounded-xl bg-white p-1 shadow-sm border border-gray-200">
              {(['general', 'ai', 'widget', 'admin'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`relative flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-200 active:scale-95 ${
                    activeTab === tab
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-blue-50 hover:text-blue-700'
                  }`}
                >
                  {tab === 'general' ? 'General' : tab === 'ai' ? 'AI Settings' : tab === 'widget' ? 'Widget' : 'Admin'}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-md">
              {activeTab === 'general' && (
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-gray-800">General Settings</h2>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                    <input
                      type="text"
                      value={localConfig.businessName}
                      onChange={(e) => updateField('businessName', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      placeholder="Your Business Name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Logo URL</label>
                    <input
                      type="text"
                      value={localConfig.logo}
                      onChange={(e) => updateField('logo', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      placeholder="https://example.com/logo.png"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Welcome Message</label>
                    <textarea
                      value={localConfig.welcomeMessage}
                      onChange={(e) => updateField('welcomeMessage', e.target.value)}
                      rows={2}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
                      placeholder="Hello! How can I help you today?"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Suggested Questions (one per line)</label>
                    <textarea
                      value={localConfig.suggestedQuestions.join('\n')}
                      onChange={(e) => updateField('suggestedQuestions', e.target.value.split('\n').filter(Boolean))}
                      rows={4}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
                      placeholder="What services do you offer?&#10;What are your business hours?&#10;How can I contact support?"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'ai' && (
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-gray-800">AI Settings</h2>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">System Prompt</label>
                    <textarea
                      value={localConfig.systemPrompt}
                      onChange={(e) => updateField('systemPrompt', e.target.value)}
                      rows={5}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none font-mono"
                      placeholder="You are a helpful customer support assistant..."
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      Instructions that define how the AI behaves
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Knowledge Base / FAQ</label>
                    <textarea
                      value={localConfig.faqKnowledge}
                      onChange={(e) => updateField('faqKnowledge', e.target.value)}
                      rows={8}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
                      placeholder="Paste your FAQ or knowledge base here...&#10;&#10;Example:&#10;Q: What are your hours?&#10;A: We are open Mon-Fri 9am-5pm EST."
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      The AI will use this information to answer customer questions
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'widget' && (
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-gray-800">Widget Appearance</h2>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Primary Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={localConfig.primaryColor}
                          onChange={(e) => updateField('primaryColor', e.target.value)}
                          className="h-9 w-9 cursor-pointer rounded-lg border border-gray-300"
                        />
                        <input
                          type="text"
                          value={localConfig.primaryColor}
                          onChange={(e) => updateField('primaryColor', e.target.value)}
                          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Secondary Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={localConfig.secondaryColor}
                          onChange={(e) => updateField('secondaryColor', e.target.value)}
                          className="h-9 w-9 cursor-pointer rounded-lg border border-gray-300"
                        />
                        <input
                          type="text"
                          value={localConfig.secondaryColor}
                          onChange={(e) => updateField('secondaryColor', e.target.value)}
                          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Background Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={localConfig.backgroundColor}
                        onChange={(e) => updateField('backgroundColor', e.target.value)}
                        className="h-9 w-9 cursor-pointer rounded-lg border border-gray-300"
                      />
                      <input
                        type="text"
                        value={localConfig.backgroundColor}
                        onChange={(e) => updateField('backgroundColor', e.target.value)}
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                      />
                    </div>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4">
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Embed Code</h3>
                    <p className="text-xs text-gray-500 mb-2">
                      Add this code to any website to embed the widget:
                    </p>
                    <pre className="rounded-lg bg-gray-800 p-3 text-xs text-green-400 overflow-x-auto">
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
                    <h2 className="text-lg font-semibold text-gray-800">Admin Settings</h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Configure your admin preferences and notification settings
                    </p>
                  </div>

                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Admin Email for Notifications</h3>
                    <p className="text-xs text-gray-500 mb-3">
                      Email notifications for new chat conversations will be sent to this address
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="email"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        placeholder="Enter email for notifications"
                        name="cs_widget_admin"
                        id="admin-email-174049"
                        autoComplete="off"
                        autoCapitalize="off"
                        autoCorrect="off"
                        spellCheck="false"
                      />
                      <button
                        onClick={handleSaveAdminEmail}
                        disabled={loadingEmail}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700 active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:active:scale-100"
                      >
                        {loadingEmail ? 'Saving...' : adminEmailSaved ? '✓ Saved!' : 'Save'}
                      </button>
                    </div>
                  </div>

                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Password</h3>
                    <p className="text-xs text-gray-500">
                      Your admin password is securely stored in the database. Use the login page to change it.
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons - only show for config tabs */}
              {activeTab !== 'admin' && (
                <div className="mt-6 flex items-center gap-3 border-t border-gray-200 pt-4">
                  <button
                    onClick={handleSave}
                    className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700 active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    {saved ? '✓ Saved!' : 'Save Configuration'}
                  </button>
                  <button
                    onClick={handleExport}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition-colors duration-200 hover:bg-blue-50 hover:text-blue-700 active:scale-95"
                  >
                    Export JSON
                  </button>
                  <button
                    onClick={handleImport}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition-colors duration-200 hover:bg-blue-50 hover:text-blue-700 active:scale-95"
                  >
                    Import JSON
                  </button>
                  <button
                    onClick={resetConfig}
                    className="ml-auto rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 transition-colors duration-200 hover:bg-red-50 hover:text-red-700 active:scale-95"
                  >
                    Reset Defaults
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Preview Panel */}
          <div className="lg:col-span-1">
            <div className="sticky top-6">
              <h3 className="mb-3 text-sm font-semibold text-gray-800">Live Preview</h3>
              <WidgetPreview config={localConfig} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
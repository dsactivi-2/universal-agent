'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useAppStore, type Language } from '@/stores/app-store';
import { api } from '@/lib/api';
import { Sun, Moon, Monitor, Key, Bell, Database, Shield, Globe, Activity, RefreshCw, CheckCircle, XCircle, Clock } from 'lucide-react';

interface HealthData {
  status: string;
  timestamp: string;
  uptime: number;
}

export default function SettingsPage() {
  const { theme, setTheme, language, setLanguage, addNotification } = useAppStore();
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [health, setHealth] = useState<HealthData | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkHealth = async () => {
    setHealthLoading(true);
    setHealthError(null);
    try {
      const data = await api.getHealth();
      setHealth(data);
      setLastChecked(new Date());
    } catch (error) {
      setHealthError(error instanceof Error ? error.message : 'Connection failed');
      setHealth(null);
    }
    setHealthLoading(false);
  };

  useEffect(() => {
    checkHealth();
    // Auto-refresh every 30 seconds
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const themes = [
    { id: 'light', name: 'Light', icon: Sun },
    { id: 'dark', name: 'Dark', icon: Moon },
    { id: 'system', name: 'System', icon: Monitor }
  ];

  const languages = [
    { id: 'de' as Language, name: 'Deutsch', flag: '🇩🇪' },
    { id: 'en' as Language, name: 'English', flag: '🇬🇧' },
    { id: 'bs' as Language, name: 'Bosanski', flag: '🇧🇦' }
  ];

  const handleLanguageChange = (langId: Language) => {
    setLanguage(langId);
    const langName = languages.find(l => l.id === langId)?.name || langId;
    addNotification({
      type: 'success',
      title: 'Language Changed',
      message: `Language set to ${langName}`
    });
  };

  const handleSaveApiKey = async () => {
    setSaving(true);
    try {
      // Save API key logic here
      await new Promise((r) => setTimeout(r, 500));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header title="Settings" subtitle="Configure your agent system" />

      <div className="p-6 max-w-3xl space-y-6">
        {/* Health Check */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <CardHeader
              title="System Health"
              subtitle="Backend connection status"
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={checkHealth}
              loading={healthLoading}
              data-testid="settings_button_health_refresh"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              Refresh
            </Button>
          </div>

          {healthError ? (
            <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
              <div className="flex items-center gap-3">
                <XCircle className="w-6 h-6 text-red-500" />
                <div>
                  <p className="font-medium text-red-700 dark:text-red-300">Connection Failed</p>
                  <p className="text-sm text-red-600 dark:text-red-400">{healthError}</p>
                </div>
              </div>
            </div>
          ) : health ? (
            <div className="space-y-4">
              {/* Status Banner */}
              <div className="flex items-center gap-3 p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <div>
                  <p className="font-medium text-green-700 dark:text-green-300">Backend Online</p>
                  <p className="text-sm text-green-600 dark:text-green-400">All systems operational</p>
                </div>
                <div className="ml-auto">
                  <Badge variant="success">
                    {health.status}
                  </Badge>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 rounded-lg bg-dark-50 dark:bg-dark-800/50">
                  <div className="flex items-center gap-2 text-dark-500 mb-1">
                    <Activity className="w-4 h-4" />
                    <span className="text-xs">Status</span>
                  </div>
                  <p className="font-semibold text-dark-900 dark:text-white capitalize">{health.status}</p>
                </div>
                <div className="p-3 rounded-lg bg-dark-50 dark:bg-dark-800/50">
                  <div className="flex items-center gap-2 text-dark-500 mb-1">
                    <Clock className="w-4 h-4" />
                    <span className="text-xs">Uptime</span>
                  </div>
                  <p className="font-semibold text-dark-900 dark:text-white">{formatUptime(health.uptime)}</p>
                </div>
                <div className="p-3 rounded-lg bg-dark-50 dark:bg-dark-800/50">
                  <div className="flex items-center gap-2 text-dark-500 mb-1">
                    <RefreshCw className="w-4 h-4" />
                    <span className="text-xs">Last Check</span>
                  </div>
                  <p className="font-semibold text-dark-900 dark:text-white">
                    {lastChecked ? lastChecked.toLocaleTimeString('de-DE') : '-'}
                  </p>
                </div>
              </div>

              {/* Server Timestamp */}
              <p className="text-xs text-dark-400 text-right">
                Server Zeit: {new Date(health.timestamp).toLocaleString('de-DE')}
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin text-primary-500" />
              <span className="ml-2 text-dark-500">Checking health...</span>
            </div>
          )}
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader
            title="Appearance"
            subtitle="Customize the look and feel"
          />
          <div className="grid grid-cols-3 gap-3">
            {themes.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id as 'light' | 'dark' | 'system')}
                  className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-colors ${
                    theme === t.id
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-dark-200 dark:border-dark-700 hover:border-dark-300 dark:hover:border-dark-600'
                  }`}
                  data-testid={`settings_button_theme_${t.id}`}
                >
                  <Icon className="w-6 h-6 text-dark-600 dark:text-dark-400" />
                  <span className="text-sm font-medium text-dark-900 dark:text-white">
                    {t.name}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Language */}
        <Card>
          <CardHeader
            title="Language"
            subtitle="Choose your preferred language"
          />
          <div className="grid grid-cols-3 gap-3">
            {languages.map((lang) => (
              <button
                key={lang.id}
                onClick={() => handleLanguageChange(lang.id)}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-colors ${
                  language === lang.id
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-dark-200 dark:border-dark-700 hover:border-dark-300 dark:hover:border-dark-600'
                }`}
                data-testid={`settings_button_language_${lang.id}`}
              >
                <span className="text-2xl">{lang.flag}</span>
                <span className="text-sm font-medium text-dark-900 dark:text-white">
                  {lang.name}
                </span>
                {language === lang.id && (
                  <span className="text-xs text-primary-500">✓ Active</span>
                )}
              </button>
            ))}
          </div>
        </Card>

        {/* API Keys */}
        <Card>
          <CardHeader
            title="API Keys"
            subtitle="Manage your API credentials"
          />
          <div className="space-y-4">
            <Input
              label="Anthropic API Key"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-ant-..."
              icon={<Key className="w-4 h-4" />}
            />
            <Input
              label="OpenAI API Key"
              type="password"
              placeholder="sk-..."
              icon={<Key className="w-4 h-4" />}
            />
            <Button onClick={handleSaveApiKey} loading={saving}>
              Save API Keys
            </Button>
          </div>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader
            title="Notifications"
            subtitle="Configure notification preferences"
          />
          <div className="space-y-4">
            {[
              { id: 'task_complete', label: 'Task completed' },
              { id: 'task_failed', label: 'Task failed' },
              { id: 'scheduler', label: 'Scheduled job executed' }
            ].map((item) => (
              <label
                key={item.id}
                className="flex items-center justify-between"
              >
                <span className="text-sm text-dark-700 dark:text-dark-300">
                  {item.label}
                </span>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 rounded border-dark-300 text-primary-500 focus:ring-primary-500"
                />
              </label>
            ))}
          </div>
        </Card>

        {/* Database */}
        <Card>
          <CardHeader title="Database" subtitle="Manage data storage" />
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-dark-50 dark:bg-dark-800/50">
              <div className="flex items-center gap-3">
                <Database className="w-5 h-5 text-dark-400" />
                <div>
                  <p className="text-sm font-medium text-dark-900 dark:text-white">
                    SQLite Database
                  </p>
                  <p className="text-xs text-dark-500 font-mono">/root/universal-agent/data/agent.db</p>
                </div>
              </div>
              <span className="text-xs text-green-500">Connected</span>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm">
                Export Data
              </Button>
              <Button variant="danger" size="sm">
                Clear All Data
              </Button>
            </div>
          </div>
        </Card>

        {/* Security */}
        <Card>
          <CardHeader title="Security" subtitle="Authentication settings" />
          <div className="space-y-4">
            <Input
              label="JWT Secret"
              type="password"
              placeholder="Your secret key"
              icon={<Shield className="w-4 h-4" />}
            />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-dark-900 dark:text-white">
                  Two-Factor Authentication
                </p>
                <p className="text-xs text-dark-500">
                  Add an extra layer of security
                </p>
              </div>
              <Button variant="secondary" size="sm">
                Enable
              </Button>
            </div>
          </div>
        </Card>

        {/* About */}
        <Card>
          <CardHeader title="About" subtitle="System information" />
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-dark-500">Version</span>
              <span className="text-dark-900 dark:text-white">0.1.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-500">Backend</span>
              <span className="text-dark-900 dark:text-white">Node.js + Express</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-500">Frontend</span>
              <span className="text-dark-900 dark:text-white">Next.js 14</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-500">Database</span>
              <span className="text-dark-900 dark:text-white">SQLite</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

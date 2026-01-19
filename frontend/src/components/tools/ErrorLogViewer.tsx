'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { api } from '@/lib/api';
import { AlertCircle, RefreshCw, Clock, Wrench, User, ChevronDown, ChevronRight } from 'lucide-react';

interface ToolError {
  timestamp: string;
  tool: string;
  userId?: string;
  error: string;
  input?: Record<string, unknown>;
}

export function ErrorLogViewer() {
  const [errors, setErrors] = useState<ToolError[]>([]);
  const [loading, setLoading] = useState(false);
  const [limit, setLimit] = useState(50);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const loadErrors = async () => {
    setLoading(true);
    try {
      const res = await api.getToolErrors(limit);
      setErrors(res.errors || []);
    } catch (e) {
      console.error('Failed to load errors:', e);
      setErrors([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadErrors();
  }, [limit]);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getToolBadgeVariant = (tool: string): 'default' | 'error' | 'warning' | 'info' | 'success' => {
    if (tool.includes('file')) return 'info';
    if (tool.includes('git')) return 'warning';
    if (tool.includes('code')) return 'error';
    return 'default';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            Tool Error Log
          </h3>
          <div className="flex items-center gap-4">
            <select
              data-testid="tools_select_error_limit"
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value))}
              className="rounded-lg border border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-800 px-3 py-1.5 text-sm text-dark-900 dark:text-white"
            >
              <option value={20}>20 Eintraege</option>
              <option value={50}>50 Eintraege</option>
              <option value={100}>100 Eintraege</option>
              <option value={200}>200 Eintraege</option>
            </select>
            <Button
              data-testid="tools_button_refresh_errors"
              onClick={loadErrors}
              loading={loading}
              variant="secondary"
              size="sm"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Aktualisieren
            </Button>
          </div>
        </div>

        <p className="text-sm text-dark-500">
          Zeigt Fehler die bei Tool-Aufrufen aufgetreten sind. Nuetzlich fuer Debugging und Monitoring.
        </p>
      </Card>

      {/* Error List */}
      <Card className="p-4">
        {loading ? (
          <div className="text-center py-8">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-primary-500" />
            <p className="mt-2 text-dark-500">Lade Fehler...</p>
          </div>
        ) : errors.length === 0 ? (
          <div className="text-center py-8">
            <AlertCircle className="w-12 h-12 mx-auto text-green-500 opacity-50" />
            <p className="mt-2 text-dark-500">Keine Fehler gefunden</p>
          </div>
        ) : (
          <div className="space-y-3">
            {errors.map((error, index) => (
              <div
                key={index}
                data-testid={`tools_error_item_${index}`}
                className="border border-dark-200 dark:border-dark-700 rounded-lg overflow-hidden"
              >
                {/* Error Header */}
                <div
                  onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
                  className="flex items-center justify-between p-3 bg-dark-50 dark:bg-dark-800/50 cursor-pointer hover:bg-dark-100 dark:hover:bg-dark-800"
                >
                  <div className="flex items-center gap-3">
                    {expandedIndex === index ? (
                      <ChevronDown className="w-4 h-4 text-dark-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-dark-400" />
                    )}
                    <Badge variant={getToolBadgeVariant(error.tool)}>
                      <Wrench className="w-3 h-3 mr-1" />
                      {error.tool}
                    </Badge>
                    <span className="text-sm text-red-500 font-medium truncate max-w-md">
                      {error.error.split('\n')[0]}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-dark-500">
                    {error.userId && (
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {error.userId}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatTime(error.timestamp)}
                    </span>
                  </div>
                </div>

                {/* Error Details (Expanded) */}
                {expandedIndex === index && (
                  <div className="p-4 border-t border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-900">
                    <div className="space-y-4">
                      {/* Error Message */}
                      <div>
                        <h4 className="text-sm font-medium text-dark-700 dark:text-dark-300 mb-2">
                          Fehlermeldung:
                        </h4>
                        <pre
                          data-testid={`tools_error_message_${index}`}
                          className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg text-sm text-red-700 dark:text-red-300 overflow-auto max-h-48"
                        >
                          {error.error}
                        </pre>
                      </div>

                      {/* Input Data */}
                      {error.input && Object.keys(error.input).length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium text-dark-700 dark:text-dark-300 mb-2">
                            Tool-Input:
                          </h4>
                          <pre
                            data-testid={`tools_error_input_${index}`}
                            className="p-3 bg-dark-100 dark:bg-dark-800 rounded-lg text-sm text-dark-900 dark:text-white overflow-auto max-h-48"
                          >
                            {JSON.stringify(error.input, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Stats */}
      {errors.length > 0 && (
        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4">Statistik</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 bg-dark-50 dark:bg-dark-800 rounded-lg">
              <p className="text-sm text-dark-500">Gesamt</p>
              <p className="text-2xl font-bold text-dark-900 dark:text-white">{errors.length}</p>
            </div>
            <div className="p-3 bg-dark-50 dark:bg-dark-800 rounded-lg">
              <p className="text-sm text-dark-500">Betroffene Tools</p>
              <p className="text-2xl font-bold text-dark-900 dark:text-white">
                {new Set(errors.map(e => e.tool)).size}
              </p>
            </div>
            <div className="p-3 bg-dark-50 dark:bg-dark-800 rounded-lg">
              <p className="text-sm text-dark-500">Betroffene User</p>
              <p className="text-2xl font-bold text-dark-900 dark:text-white">
                {new Set(errors.filter(e => e.userId).map(e => e.userId)).size}
              </p>
            </div>
            <div className="p-3 bg-dark-50 dark:bg-dark-800 rounded-lg">
              <p className="text-sm text-dark-500">Haeufigster Fehler-Tool</p>
              <p className="text-lg font-bold text-dark-900 dark:text-white truncate">
                {Object.entries(
                  errors.reduce((acc, e) => ({ ...acc, [e.tool]: (acc[e.tool] || 0) + 1 }), {} as Record<string, number>)
                ).sort((a, b) => b[1] - a[1])[0]?.[0] || '-'}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

export default ErrorLogViewer;

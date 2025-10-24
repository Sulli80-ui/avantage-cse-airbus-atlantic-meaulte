import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface ActivityLog {
  id: string;
  action: string;
  user: string;
  details: any;
  timestamp: string;
}

const ActivityLogsViewer: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const response = await axios.get('/api/activity-logs?limit=50');
      setLogs(response.data);
    } catch (error) {
      console.error('Failed to fetch activity logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action: string) => {
    if (action.includes('create')) return '➕';
    if (action.includes('update')) return '✏️';
    if (action.includes('delete')) return '🗑️';
    if (action.includes('import')) return '📅';
    if (action.includes('export')) return '📤';
    return '📝';
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('fr-FR');
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin h-8 w-8 border-4 border-rose-600 border-t-transparent rounded-full mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-bold mb-4 text-slate-800 dark:text-slate-100">
        📊 Historique d'activité
      </h3>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {logs.length === 0 ? (
          <p className="text-slate-600 dark:text-slate-400 text-center py-4">
            Aucune activité enregistrée
          </p>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors"
            >
              <span className="text-2xl">{getActionIcon(log.action)}</span>
              <div className="flex-1">
                <p className="font-medium text-slate-800 dark:text-slate-100">
                  {log.action.replace(/_/g, ' ')}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Par: {log.user}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-500">
                  {formatTimestamp(log.timestamp)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ActivityLogsViewer;
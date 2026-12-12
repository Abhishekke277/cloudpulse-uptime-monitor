import { X, CheckCircle2, XCircle } from 'lucide-react';

export default function LogsModal({ service, logs, loading, onClose }) {
  if (!service) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full max-h-[80vh] flex flex-col">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-white">Health Check History — {service.name}</h3>
            <p className="text-xs text-slate-400 truncate">{service.url}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-2">
          {loading ? (
            <p className="text-sm text-slate-400 text-center py-8">Loading check logs...</p>
          ) : logs.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-8">
              No health checks recorded yet. Click "Ping" to run a check.
            </p>
          ) : (
            logs.map((log) => (
              <div
                key={log._id}
                className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {log.isUp ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-slate-200 font-medium">
                      {log.isUp ? 'Healthy' : 'Incident'}{' '}
                      {log.statusCode ? `(HTTP ${log.statusCode})` : ''}
                    </p>
                    {log.errorMessage && (
                      <p className="text-rose-400 truncate mt-0.5">{log.errorMessage}</p>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0 text-slate-400">
                  <p className="text-slate-200 font-mono">{log.latencyMs} ms</p>
                  <p>{new Date(log.checkedAt).toLocaleString()}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
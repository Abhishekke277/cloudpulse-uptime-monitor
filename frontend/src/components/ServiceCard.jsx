import { Play, History, Trash2, ExternalLink, Clock } from 'lucide-react';

export default function ServiceCard({
  service,
  onPing,
  onViewLogs,
  onDelete,
  isPinging,
}) {
  const statusStyles = {
    UP: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    DOWN: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    PENDING: 'bg-slate-700/40 text-slate-300 border-slate-600/40',
  };

  return (
    <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1 min-w-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
              statusStyles[service.currentStatus] || statusStyles.PENDING
            }`}
          >
            {service.currentStatus}
          </span>
          <h3 className="font-semibold text-white truncate">{service.name}</h3>
          <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
            {service.environment}
          </span>
        </div>

        <a
          href={service.url}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-slate-400 hover:text-sky-400 flex items-center gap-1 truncate"
        >
          {service.url}
          <ExternalLink className="w-3 h-3 shrink-0" />
        </a>

        <div className="flex items-center gap-4 text-xs text-slate-400 pt-1">
          <span>
            Expected: <strong className="text-slate-200">{service.expectedStatus}</strong>
          </span>
          <span>
            Last Code:{' '}
            <strong className="text-slate-200">{service.lastStatusCode ?? '—'}</strong>
          </span>
          <span>
            Latency:{' '}
            <strong className="text-slate-200">
              {service.lastLatencyMs !== null ? `${service.lastLatencyMs} ms` : '—'}
            </strong>
          </span>
          {service.lastCheckedAt && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {new Date(service.lastCheckedAt).toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => onPing(service._id)}
          disabled={isPinging}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-medium disabled:opacity-50 transition cursor-pointer"
        >
          <Play className={`w-3.5 h-3.5 ${isPinging ? 'animate-pulse' : ''}`} />
          {isPinging ? 'Pinging...' : 'Ping'}
        </button>

        <button
          onClick={() => onViewLogs(service)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition cursor-pointer"
        >
          <History className="w-3.5 h-3.5" />
          Logs
        </button>

        <button
          onClick={() => onDelete(service._id)}
          title="Delete Monitor"
          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
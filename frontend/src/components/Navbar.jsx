import { Activity, RefreshCw } from 'lucide-react';

export default function Navbar({ onPingAll, isPingingAll, serviceCount }) {
  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
            <Activity className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">CloudPulse</h1>
            <p className="text-xs text-slate-400">API & Service Uptime Monitor</p>
          </div>
        </div>

        <button
          onClick={onPingAll}
          disabled={isPingingAll || serviceCount === 0}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-white transition cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${isPingingAll ? 'animate-spin' : ''}`} />
          {isPingingAll ? 'Checking All...' : 'Ping All Services'}
        </button>
      </div>
    </header>
  );
}
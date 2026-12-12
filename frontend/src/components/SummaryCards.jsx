import { Server, CheckCircle2, AlertTriangle, Gauge } from 'lucide-react';

export default function SummaryCards({ services }) {
  const total = services.length;
  const upCount = services.filter((s) => s.currentStatus === 'UP').length;
  const downCount = services.filter((s) => s.currentStatus === 'DOWN').length;

  const checkedWithLatency = services.filter((s) => typeof s.lastLatencyMs === 'number');
  const avgLatency =
    checkedWithLatency.length > 0
      ? Math.round(
          checkedWithLatency.reduce((acc, s) => acc + s.lastLatencyMs, 0) /
            checkedWithLatency.length
        )
      : 0;

  const cards = [
    {
      label: 'Total Monitors',
      value: total,
      icon: Server,
      color: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
    },
    {
      label: 'Healthy (UP)',
      value: upCount,
      icon: CheckCircle2,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      label: 'Down / Incidents',
      value: downCount,
      icon: AlertTriangle,
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    },
    {
      label: 'Avg Latency',
      value: `${avgLatency} ms`,
      icon: Gauge,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between"
          >
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider">{card.label}</p>
              <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
            </div>
            <div className={`p-3 rounded-lg border ${card.color}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
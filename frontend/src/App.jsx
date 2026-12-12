import { useEffect, useState, useCallback } from 'react';
import Navbar from './components/Navbar';
import SummaryCards from './components/SummaryCards';
import AddServiceForm from './components/AddServiceForm';
import ServiceCard from './components/ServiceCard';
import LogsModal from './components/LogsModal';
import {
  fetchServices,
  createService,
  deleteService,
  pingService,
  pingAllServices,
  fetchServiceLogs,
} from './services/api';

export default function App() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [envFilter, setEnvFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [pingingIds, setPingingIds] = useState({});
  const [isPingingAll, setIsPingingAll] = useState(false);

  const [selectedService, setSelectedService] = useState(null);
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const loadServices = useCallback(async () => {
    try {
      const { data } = await fetchServices();
      setServices(data.data);
    } catch (err) {
      console.error('Failed to load services:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const handleAddService = async (payload) => {
    const { data } = await createService(payload);
    setServices((prev) => [data.data, ...prev]);
  };

  const handlePingSingle = async (id) => {
    setPingingIds((prev) => ({ ...prev, [id]: true }));
    try {
      const { data } = await pingService(id);
      const updated = data.data.service;
      setServices((prev) => prev.map((s) => (s._id === id ? updated : s)));
    } catch (err) {
      alert(err.response?.data?.message || 'Ping failed');
    } finally {
      setPingingIds((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handlePingAll = async () => {
    setIsPingingAll(true);
    try {
      const { data } = await pingAllServices();
      setServices(data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Bulk ping failed');
    } finally {
      setIsPingingAll(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this monitor? This action cannot be undone.')) return;
    try {
      await deleteService(id);
      setServices((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleViewLogs = async (service) => {
    setSelectedService(service);
    setLogsLoading(true);
    try {
      const { data } = await fetchServiceLogs(service._id);
      setLogs(data.data);
    } catch (err) {
      console.error('Failed to load logs:', err);
      setLogs([]);
    } finally {
      setLogsLoading(false);
    }
  };

  const filteredServices = services.filter((s) => {
    const matchEnv = envFilter === 'All' || s.environment === envFilter;
    const matchStatus = statusFilter === 'All' || s.currentStatus === statusFilter;
    return matchEnv && matchStatus;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar
        onPingAll={handlePingAll}
        isPingingAll={isPingingAll}
        serviceCount={services.length}
      />

      <main className="max-w-6xl mx-auto px-4 py-6">
        <SummaryCards services={services} />
        <AddServiceForm onAdd={handleAddService} />

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            {['All', 'Production', 'Staging', 'Development'].map((env) => (
              <button
                key={env}
                onClick={() => setEnvFilter(env)}
                aria-pressed={envFilter === env}
                aria-label={`Filter by environment: ${env}`}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  envFilter === env
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {env}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {['All', 'UP', 'DOWN', 'PENDING'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                aria-pressed={statusFilter === st}
                aria-label={`Filter by status: ${st}`}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  statusFilter === st
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Service List */}
        {loading ? (
          <p className="text-center text-slate-400 py-12">Loading monitors...</p>
        ) : filteredServices.length === 0 ? (
          <div className="text-center py-12 rounded-xl bg-slate-900/50 border border-slate-800">
            <p className="text-slate-300 font-medium">No monitors match your filter</p>
            <p className="text-xs text-slate-500 mt-1">
              Add an endpoint above (e.g. https://jsonplaceholder.typicode.com/posts/1) to start monitoring.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredServices.map((service) => (
              <ServiceCard
                key={service._id}
                service={service}
                onPing={handlePingSingle}
                onViewLogs={handleViewLogs}
                onDelete={handleDelete}
                isPinging={!!pingingIds[service._id]}
              />
            ))}
          </div>
        )}
      </main>

      <LogsModal
        service={selectedService}
        logs={logs}
        loading={logsLoading}
        onClose={() => setSelectedService(null)}
      />
    </div>
  );
}
import { useState } from 'react';
import { PlusCircle } from 'lucide-react';

export default function AddServiceForm({ onAdd }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [environment, setEnvironment] = useState('Production');
  const [expectedStatus, setExpectedStatus] = useState(200);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isBlockedHost = (targetUrl) => {
    try {
      const { hostname } = new URL(targetUrl);
      const host = hostname.toLowerCase();
      return (
        host === 'localhost' ||
        host === '::1' ||
        host.startsWith('127.') ||
        host.startsWith('10.') ||
        host.startsWith('192.168.') ||
        host.startsWith('169.254.')
      );
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^https?:\/\/.+/.test(url.trim())) {
      setError('URL must start with http:// or https://');
      return;
    }

    if (isBlockedHost(url.trim())) {
      setError('Local or private IP addresses are blocked for security (SSRF protection).');
      return;
    }

    setSubmitting(true);
    try {
      await onAdd({
        name: name.trim(),
        url: url.trim(),
        environment,
        expectedStatus: Number(expectedStatus),
      });
      setName('');
      setUrl('');
      setExpectedStatus(200);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add service');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-5 rounded-xl bg-slate-900 border border-slate-800 mb-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <PlusCircle className="w-4 h-4 text-emerald-400" />
          Register New Endpoint Monitor
        </h2>
        <span id="expectedStatus-help" className="text-xs text-slate-500">
          HTTP Status Range: 100–599
        </span>
      </div>

      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="mb-4 px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <input
          type="text"
          placeholder="Service Name (e.g. Auth API)"
          aria-label="Service name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="md:col-span-3 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
        />

        <input
          type="url"
          placeholder="https://api.example.com/health"
          aria-label="Endpoint URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
          className="md:col-span-4 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
        />

        <select
          aria-label="Environment"
          value={environment}
          onChange={(e) => setEnvironment(e.target.value)}
          className="md:col-span-2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500"
        >
          <option value="Production">Production</option>
          <option value="Staging">Staging</option>
          <option value="Development">Development</option>
        </select>

        <input
          type="number"
          min="100"
          max="599"
          aria-label="Expected HTTP Status Code"
          aria-describedby="expectedStatus-help"
          value={expectedStatus}
          onChange={(e) => setExpectedStatus(e.target.value)}
          title="Expected HTTP Status Code"
          className="md:col-span-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500"
        />

        <button
          type="submit"
          disabled={submitting}
          className="md:col-span-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-sm font-medium text-white transition cursor-pointer"
        >
          {submitting ? 'Adding...' : 'Add Monitor'}
        </button>
      </div>
    </form>
  );
}
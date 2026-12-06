import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../components/brand-mark';
import { CheckCircle2, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';

interface StatusPayload {
  ok: boolean;
  service: string;
  time: string;
  commit: string | null;
  region: string | null;
  checks: Array<{ name: string; ok: boolean; detail?: string; required?: boolean }>;
}

export function StatusPage() {
  const [data, setData] = useState<StatusPayload | null>(null);
  const [busy, setBusy] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setBusy(true);
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 8000);
      const res = await fetch('/api/chat?action=status', { cache: 'no-store', signal: controller.signal });
      window.clearTimeout(timeout);
      if (!res.ok) throw new Error(`Status endpoint returned ${res.status}`);
      const payload = await res.json();
      if (!payload || typeof payload.ok !== 'boolean' || !Array.isArray(payload.checks)) {
        throw new Error('Invalid status response');
      }
      setData(payload);
      setError(null);
      setLastCheckedAt(Date.now());
    } catch (err) {
      setData(null);
      setError(err instanceof Error && err.name === 'AbortError' ? 'The status check timed out.' : 'The status service could not be reached.');
      setLastCheckedAt(Date.now());
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 30000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen bg-[#080a10] text-zinc-100">
      <header className="border-b border-white/[.08] bg-[#080a10]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <BrandMark size={28} />
            <span className="text-sm font-medium">Zexilla Status</span>
          </Link>
          <button
            type="button"
            onClick={() => void load()}
            className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white"
          >
            <RefreshCw size={13} className={busy ? 'animate-spin' : ''} />
            {busy ? 'Checking…' : 'Refresh'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10">
        <div
          className={`rounded-2xl border p-6 mb-6 ${
            data?.ok
              ? 'border-emerald-400/25 bg-emerald-500/[.06]'
              : 'border-red-400/25 bg-red-500/[.06]'
          }`}
        >
          <div className="flex items-center gap-2 text-lg font-semibold">
            {data?.ok ? (
              <CheckCircle2 className="text-emerald-400" size={22} />
            ) : (
              <XCircle className="text-red-400" size={22} />
            )}
            {data ? (data.ok ? 'All systems operational' : 'Degraded') : 'Checking…'}
          </div>
          <p className="mt-2 text-xs text-zinc-400">
            {data?.time ? `Last check ${new Date(data.time).toLocaleString()}` : 'No successful check yet'}
            {data?.region ? ` · ${data.region}` : ''}
            {data?.commit ? ` · ${data.commit.slice(0, 7)}` : ''}
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-6 rounded-xl border border-amber-400/20 bg-amber-400/[.05] px-4 py-3 text-xs text-amber-200">
            {error} {lastCheckedAt ? `Checked ${new Date(lastCheckedAt).toLocaleTimeString()}.` : ''}
          </div>
        )}

        <ul className="space-y-2">
          {(data?.checks || []).map((c) => (
            <li
              key={c.name}
              className="flex items-center justify-between rounded-xl border border-white/[.07] bg-[#0b0b0e] px-4 py-3 text-sm"
            >
              <span className="capitalize text-white">{c.name}</span>
              <span className="flex items-center gap-2 text-xs text-zinc-400">
                {c.detail}
                {!c.ok && c.required === false && <span className="rounded-md border border-amber-400/20 bg-amber-400/[.06] px-1.5 py-0.5 text-[10px] text-amber-300">Optional</span>}
                {c.ok ? (
                  <CheckCircle2 size={16} className="text-emerald-400" />
                ) : c.required === false ? (
                  <AlertTriangle size={16} className="text-amber-300" />
                ) : (
                  <XCircle size={16} className="text-red-400" />
                )}
              </span>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

export default StatusPage;

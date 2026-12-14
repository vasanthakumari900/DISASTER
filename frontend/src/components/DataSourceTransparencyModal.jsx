import React, { useState, useEffect } from 'react';
import { Database, X, CheckCircle2, AlertTriangle, ExternalLink, ShieldCheck, RefreshCw } from 'lucide-react';
import { apiFetch, apiErrorText } from '../api';

export default function DataSourceTransparencyModal({ isOpen, onClose }) {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [loadedAt, setLoadedAt] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    setError(null);
    apiFetch('/api/sources')
      .then(data => {
        setSources(data.sources || []);
        setLoadedAt(new Date().toLocaleString());
      })
      .catch(err => {
        console.error(err);
        setError(apiErrorText(err));
      })
      .finally(() => setLoading(false));
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans">
      <div className="bg-graphite-900 border border-graphite-800 rounded-xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-graphite-800 flex items-center justify-between bg-graphite-950">
          <div>
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-pralaya-cyan" />
              <h2 className="text-base font-bold text-slate-100 font-mono uppercase">
                Data Source Transparency & Provenance Registry
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-pralaya-cyan border border-pralaya-cyan/40">
                SIH Evaluator Audit View
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Strict zero-mock data policy: every metric displayed is traceable back to an authoritative Indian or global geospatial provider.
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-graphite-800 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Source Matrix Table */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="bg-cyan-950/40 p-3 rounded-lg border border-cyan-800/60 text-xs text-cyan-200 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-pralaya-cyan" />
              <span>
                <b>MANDATE COMPLIANCE:</b> No randomly generated synthetic numbers are permitted for core disaster intelligence.
              </span>
            </div>
            <span className="font-mono text-[10px] uppercase text-cyan-300">
              {sources.length} Registered Providers{loadedAt ? ` • Loaded ${loadedAt}` : ''}
            </span>
          </div>

          {error && (
            <div className="rounded border border-red-800 bg-red-950/60 p-3 text-xs text-red-200">
              <div className="font-mono font-bold uppercase text-[11px]">Source registry unavailable</div>
              <div className="mt-0.5 break-words">{error}</div>
            </div>
          )}

          {loading && sources.length === 0 && (
            <p className="text-xs font-mono text-slate-400">Loading source registry…</p>
          )}

          <div className="space-y-3">
            {sources.map((src, idx) => {
              const isAvail = src.availability_status === 'AVAILABLE';
              const isStatic = src.availability_status === 'STATIC_DATASET';
              const isNotConfig = src.availability_status === 'NOT_CONFIGURED';
              const statusLabel = isStatic ? 'STATIC DATASET' : src.availability_status;

              return (
                <div
                  key={idx}
                  className="bg-graphite-950 p-4 rounded-lg border border-graphite-800 hover:border-graphite-700 transition-all space-y-2.5"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-graphite-800 pb-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-mono font-bold text-pralaya-cyan">
                          {src.source_type}
                        </span>
                        <h3 className="text-sm font-bold text-slate-100">{src.source_name}</h3>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 font-medium">Provider: {src.provider}</p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase flex items-center gap-1 ${
                        isAvail
                          ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                          : isStatic
                          ? 'bg-cyan-950 text-cyan-300 border-cyan-800'
                          : isNotConfig
                          ? 'bg-graphite-800 text-slate-400 border-graphite-700'
                          : 'bg-red-950 text-red-400 border-red-800'
                      }`}>
                        {isAvail ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                        <span>{statusLabel}</span>
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase">Geographic Coverage</span>
                      <div className="text-slate-300 truncate mt-0.5" title={src.geographic_coverage}>
                        {src.geographic_coverage}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase">Refresh Interval</span>
                      <div className="text-slate-300 mt-0.5">{src.refresh_interval}</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase">Data Quality Tier</span>
                      <div className="text-emerald-400 mt-0.5">{src.data_quality}</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase">License / Attribution</span>
                      <div className="text-slate-300 truncate mt-0.5" title={src.license_or_attribution}>
                        {src.license_or_attribution}
                      </div>
                    </div>
                  </div>

                  {src.integration_note && (
                    <div className="text-[10px] font-mono text-slate-400 bg-graphite-900 px-3 py-1.5 rounded border border-graphite-800/80">
                      <span className="text-slate-500 uppercase">Integration:</span>{' '}
                      <span className={isAvail ? 'text-emerald-400' : isStatic ? 'text-cyan-300' : 'text-amber-400'}>
                        {src.integration_type || src.availability_status}
                      </span>
                      <span className="text-slate-400"> — {src.integration_note}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 bg-graphite-900 px-3 py-1.5 rounded border border-graphite-800/80">
                    <span className="truncate max-w-md">Endpoint: {src.endpoint}</span>
                    {src.attribution_url && (
                      <a
                        href={src.attribution_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-pralaya-cyan hover:underline flex items-center gap-1"
                      >
                        <span>Official Portal</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

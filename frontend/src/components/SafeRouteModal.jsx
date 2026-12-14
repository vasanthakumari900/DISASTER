import React, { useState, useEffect } from 'react';
import { Navigation, X, AlertTriangle, ShieldCheck, Clock, MapPin, ArrowRight } from 'lucide-react';
import { apiFetch, apiErrorText } from '../api';

export default function SafeRouteModal({ isOpen, onClose }) {
  const [corridors, setCorridors] = useState(['sevoke_gangtok', 'dimapur_kohima', 'guwahati_shillong']);
  const [selectedCorridor, setSelectedCorridor] = useState('sevoke_gangtok');
  const [routeData, setRouteData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    setError(null);
    apiFetch(`/api/routes/calculate?corridor=${encodeURIComponent(selectedCorridor)}`)
      .then(data => setRouteData(data))
      .catch(err => {
        console.error(err);
        setRouteData(null);
        setError(apiErrorText(err));
      })
      .finally(() => setLoading(false));
  }, [isOpen, selectedCorridor]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans">
      <div className="bg-graphite-900 border border-graphite-800 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-graphite-800 flex items-center justify-between bg-graphite-950">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Navigation className="w-5 h-5 text-pralaya-emerald" />
              <span>Evacuation & Lower-Risk Route Engine</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Calculates dynamic route alternatives penalizing steep unstable escarpments and active landslide hazard zones.
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-graphite-800 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Corridor Selection */}
          <div>
            <label className="text-xs font-mono text-slate-400 block mb-2">Select Critical Lifeline Corridor</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { id: 'sevoke_gangtok', name: 'NH-10 Sevoke - Gangtok', desc: 'Teesta River Gorge Corridor' },
                { id: 'dimapur_kohima', name: 'NH-29 Dimapur - Kohima', desc: 'Chumukedima Pagla Pahar Cut' },
                { id: 'guwahati_shillong', name: 'NH-106 Guwahati - Shillong', desc: 'Umiam Escarpment Road' },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setSelectedCorridor(item.id)}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    selectedCorridor === item.id
                      ? 'bg-emerald-950/50 border-emerald-500 text-slate-100'
                      : 'bg-graphite-950 border-graphite-800 text-slate-400 hover:border-graphite-700'
                  }`}
                >
                  <div className="font-bold text-xs text-slate-200">{item.name}</div>
                  <div className="text-[10px] text-slate-500 mt-1 font-mono">{item.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded border border-red-800 bg-red-950/60 p-3 text-xs text-red-200">
              <div className="font-mono font-bold uppercase text-[11px]">Route data unavailable</div>
              <div className="mt-0.5 break-words">{error}</div>
            </div>
          )}

          {loading && !routeData && !error && (
            <p className="text-xs font-mono text-slate-400">Loading corridor geometry…</p>
          )}

          {routeData && (
            <div className="space-y-4">
              {/* Route Comparison Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Fastest Route Card */}
                <div className="bg-graphite-950 p-4 rounded-lg border border-red-900/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase font-bold text-red-400 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                      <span>Fastest Route</span>
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800 font-bold">
                      {routeData.fastest_route.hazard_rating}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-100">
                    {routeData.fastest_route.name}
                  </h3>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-graphite-900 p-2.5 rounded border border-graphite-800">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase">Distance</span>
                      <div className="text-slate-200 font-bold">{routeData.fastest_route.distance_km} km</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase">Est. Transit</span>
                      <div className="text-slate-200 font-bold">{routeData.fastest_route.est_time_hours} Hours</div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-400 space-y-1">
                    <span className="text-[11px] font-mono text-red-400 font-semibold">Active Hazard Stretches:</span>
                    <ul className="list-disc list-inside text-[11px] text-slate-300">
                      {routeData.fastest_route.critical_hazard_stretches?.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Lower Risk Route Card */}
                <div className="bg-graphite-950 p-4 rounded-lg border border-emerald-800/60 space-y-3 shadow-lg shadow-emerald-950/20">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase font-bold text-pralaya-emerald flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-pralaya-emerald" />
                      <span>Lower Risk Route</span>
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                      {routeData.lower_risk_route.hazard_rating}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-100">
                    {routeData.lower_risk_route.name}
                  </h3>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-graphite-900 p-2.5 rounded border border-graphite-800">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase">Distance</span>
                      <div className="text-emerald-300 font-bold">{routeData.lower_risk_route.distance_km} km</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase">Est. Transit</span>
                      <div className="text-emerald-300 font-bold">{routeData.lower_risk_route.est_time_hours} Hours</div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed bg-graphite-900/60 p-2 rounded border border-graphite-800">
                    {routeData.lower_risk_route.bypass_advantage}
                  </p>
                </div>
              </div>

              {/* Recommendation Box */}
              <div className="bg-graphite-950 p-3.5 rounded-lg border border-graphite-800 text-xs">
                <div className="text-[11px] font-mono text-pralaya-cyan uppercase font-bold mb-1">
                  Operations Command Recommendation
                </div>
                <p className="text-slate-200 font-medium">
                  {routeData.recommendation}
                </p>
                <div className="mt-2 text-[10px] font-mono text-slate-500 italic border-t border-graphite-800 pt-1">
                  {routeData.disclaimer}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

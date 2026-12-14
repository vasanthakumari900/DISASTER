import React, { useState } from 'react';
import { Sliders, X, AlertTriangle, CloudRain, Shield, Activity, ArrowRight, Route } from 'lucide-react';
import { apiFetch, apiErrorText } from '../api';

export default function ScenarioSimulatorModal({ isOpen, onClose }) {
  const [rainfallPct, setRainfallPct] = useState(50);
  const [durationHours, setDurationHours] = useState(6);
  const [soilSaturationOverride, setSoilSaturationOverride] = useState('');
  const [stateFilter, setStateFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [scenarioResult, setScenarioResult] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const runSimulation = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        rainfall_increase_pct: parseFloat(rainfallPct),
        duration_hours: parseInt(durationHours),
        soil_saturation_override_pct: soilSaturationOverride ? parseFloat(soilSaturationOverride) : null,
        state_filter: stateFilter === 'all' ? null : stateFilter
      };

      const data = await apiFetch('/api/scenarios/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }, 90000);
      setScenarioResult(data);
    } catch (err) {
      console.error(err);
      setScenarioResult(null);
      setError(apiErrorText(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-graphite-900 border border-graphite-800 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden font-sans">
        {/* Banner Warning Watermark */}
        <div className="bg-amber-950/80 border-b border-amber-800/80 px-4 py-2 flex items-center justify-between text-amber-300 text-xs font-mono font-bold">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>PROJECTED SCENARIO MODE — NOT LIVE OBSERVATIONS</span>
          </div>
          <span className="text-[10px] uppercase tracking-wider text-amber-400/80">Simulated Stress Test Engine</span>
        </div>

        {/* Modal Header */}
        <div className="p-4 border-b border-graphite-800 flex items-center justify-between bg-graphite-950">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-pralaya-amber" />
              <span>What-If Landslide Risk Simulator</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Perturbs live meteorological baselines to stress-test slope stability, highway lifelines, and emergency response. Scores use deterministic rule-based scoring, not a trained ML model.
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-graphite-800 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Controls Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-graphite-950 p-4 rounded-lg border border-graphite-800">
            {/* Rainfall Increase % */}
            <div>
              <div className="flex justify-between text-xs font-mono mb-2">
                <span className="text-slate-300 font-semibold flex items-center gap-1">
                  <CloudRain className="w-3.5 h-3.5 text-blue-400" />
                  <span>Rainfall Increase</span>
                </span>
                <span className="text-pralaya-cyan font-bold">+{rainfallPct}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="200"
                step="10"
                value={rainfallPct}
                onChange={(e) => setRainfallPct(e.target.value)}
                className="w-full accent-pralaya-cyan cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                <span>Baseline (+0%)</span>
                <span>Moderate (+50%)</span>
                <span>Extreme (+200%)</span>
              </div>
            </div>

            {/* Deluge Duration */}
            <div>
              <div className="flex justify-between text-xs font-mono mb-2">
                <span className="text-slate-300 font-semibold">Continuous Duration</span>
                <span className="text-amber-400 font-bold">{durationHours} Hours</span>
              </div>
              <select
                value={durationHours}
                onChange={(e) => setDurationHours(e.target.value)}
                className="w-full bg-graphite-900 border border-graphite-800 text-xs text-slate-200 rounded p-2 focus:outline-none focus:border-pralaya-amber"
              >
                <option value="6">6 Hours (Flash Cloudburst)</option>
                <option value="12">12 Hours (Sustained Downpour)</option>
                <option value="24">24 Hours (Prolonged Monsoon Surge)</option>
                <option value="48">48 Hours (Multi-Day Saturation Deluge)</option>
              </select>
            </div>

            {/* State Filter */}
            <div>
              <div className="flex justify-between text-xs font-mono mb-2">
                <span className="text-slate-300 font-semibold">Simulate Region</span>
                <span className="text-slate-400 uppercase text-[10px]">{stateFilter}</span>
              </div>
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="w-full bg-graphite-900 border border-graphite-800 text-xs text-slate-200 rounded p-2 focus:outline-none focus:border-pralaya-cyan"
              >
                <option value="all">All NER States (8)</option>
                <option value="Sikkim">Sikkim (Severe Vulnerability)</option>
                <option value="Meghalaya">Meghalaya (Khasi/Garo Hills)</option>
                <option value="Assam">Assam (Dima Hasao Corridor)</option>
                <option value="Nagaland">Nagaland (NH-29 Corridor)</option>
                <option value="Manipur">Manipur (Tupul Slopes)</option>
                <option value="Mizoram">Mizoram (Aizawl Hills)</option>
                <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                <option value="Tripura">Tripura</option>
              </select>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex justify-end">
            <button
              onClick={runSimulation}
              disabled={loading}
              className="px-5 py-2.5 rounded bg-pralaya-amber text-graphite-950 font-bold text-xs font-mono uppercase hover:bg-amber-400 transition-all flex items-center space-x-2 disabled:opacity-50"
            >
              <Activity className="w-4 h-4" />
              <span>{loading ? 'Re-running Rule-Based Risk Assessment...' : 'Execute What-If Projection'}</span>
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded border border-red-800 bg-red-950/60 p-3 text-xs text-red-200">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-mono font-bold uppercase text-[11px]">Simulation did not run</div>
                <div className="mt-0.5 break-words">{error}</div>
              </div>
            </div>
          )}

          {/* Results Display */}
          {scenarioResult && (
            <div className="space-y-4 pt-2 border-t border-graphite-800">
              {/* Summary Stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-graphite-950 p-3 rounded border border-graphite-800 text-center">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Simulated Nodes</span>
                  <div className="text-xl font-bold font-mono text-slate-100 mt-0.5">
                    {scenarioResult.total_nodes_simulated}
                  </div>
                </div>
                <div className="bg-graphite-950 p-3 rounded border border-red-900/50 text-center">
                  <span className="text-[10px] font-mono text-red-400 uppercase">Critical Risk Zones</span>
                  <div className="text-xl font-bold font-mono text-pralaya-crimson mt-0.5">
                    {scenarioResult.critical_risk_zones_count}
                  </div>
                </div>
                <div className="bg-graphite-950 p-3 rounded border border-orange-900/50 text-center">
                  <span className="text-[10px] font-mono text-orange-400 uppercase">Newly Escalated</span>
                  <div className="text-xl font-bold font-mono text-pralaya-orange mt-0.5">
                    +{scenarioResult.newly_escalated_zones_count}
                  </div>
                </div>
              </div>

              {/* Potentially Exposed Highway Corridors */}
              <div className="bg-graphite-950 p-4 rounded-lg border border-graphite-800">
                <h3 className="text-xs font-mono font-bold text-slate-200 uppercase flex items-center gap-2 mb-3">
                  <Route className="w-4 h-4 text-pralaya-crimson" />
                  <span>Potentially Threatened Road Corridors</span>
                </h3>

                <div className="space-y-2">
                  {scenarioResult.exposed_road_segments.length === 0 ? (
                    <p className="text-xs text-slate-500 font-mono">No arterial highways breached critical threshold under this parameter.</p>
                  ) : (
                    scenarioResult.exposed_road_segments.map((road, idx) => (
                      <div key={idx} className="bg-graphite-900 p-3 rounded border border-red-950 flex flex-col md:flex-row md:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs font-bold text-slate-100">{road.corridor}</span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 bg-red-950 text-red-400 border border-red-800 rounded">
                              {road.vulnerable_stretch_km} km at risk
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1">
                            Critical nodes: {road.critical_hazard_nodes.join(', ')}
                          </p>
                        </div>
                        <div className="text-[11px] text-amber-300 font-mono bg-amber-950/40 px-2 py-1 rounded border border-amber-900/60 max-w-xs">
                          {road.recommended_action}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Provenance */}
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 border-t border-graphite-800 pt-2">
                <span>SCENARIO {scenarioResult.scenario_id}</span>
                <span>BASELINE OBSERVED AT {scenarioResult.baseline_timestamp}</span>
              </div>

              {/* Disclaimer */}
              <p className="text-[10px] text-slate-500 font-mono italic">
                {scenarioResult.disclaimer}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

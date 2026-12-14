import React from 'react';
import {
  ShieldAlert,
  X,
  Droplets,
  Mountain,
  Gauge,
  Clock,
  ExternalLink,
  Info,
  Layers,
  Sparkles,
  WifiOff,
  Cpu
} from 'lucide-react';

export default function LocationInspector({ nodeData, onClose }) {
  if (!nodeData) return null;

  const {
    location_name,
    node_id,
    state,
    district,
    coordinates,
    overall_risk_score,
    risk_category,
    model_confidence,
    data_completeness,
    data_freshness,
    model_version,
    prediction_timestamp,
    primary_contributors = [],
    rain_trigger = {},
    soil_condition = {},
    terrain_susceptibility = {},
    historical_susceptibility = {},
    visual_change_signal = {},
    available_sources = {}
  } = nodeData;

  // Determine badge color
  let badgeColor = 'bg-emerald-950 text-emerald-400 border-emerald-800';
  let gaugeColor = '#10b981';
  if (risk_category === 'CRITICAL') {
    badgeColor = 'bg-red-950 text-red-400 border-red-800';
    gaugeColor = '#ef4444';
  } else if (risk_category === 'HIGH') {
    badgeColor = 'bg-orange-950 text-orange-400 border-orange-800';
    gaugeColor = '#f97316';
  } else if (risk_category === 'MODERATE') {
    badgeColor = 'bg-amber-950 text-amber-400 border-amber-800';
    gaugeColor = '#f59e0b';
  }

  return (
    <div className="absolute inset-y-0 right-0 w-full sm:w-[440px] h-full bg-graphite-900 border-l border-graphite-800 flex flex-col z-30 shadow-2xl overflow-hidden font-sans">
      {/* Inspector Header */}
      <div className="p-4 border-b border-graphite-800 bg-graphite-950 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-mono text-xs text-pralaya-cyan px-1.5 py-0.5 rounded bg-cyan-950/80 border border-pralaya-cyan/30">
              {node_id}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {coordinates?.lat?.toFixed(4)}°N, {coordinates?.lon?.toFixed(4)}°E
            </span>
          </div>
          <h2 className="text-base font-bold text-slate-100 mt-1 truncate max-w-[340px]">
            {location_name}
          </h2>
          <p className="text-xs text-slate-400">{district}, {state}</p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded hover:bg-graphite-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Inspector Body Scrollable */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Core Risk Gauge & Provenance Meta */}
        <div className="p-3.5 rounded-lg bg-graphite-950 border border-graphite-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase text-slate-400 font-semibold tracking-wider">
              Landslide Risk Index
            </span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded border uppercase font-mono ${badgeColor}`}>
              {risk_category} RISK
            </span>
          </div>

          <div className="flex items-baseline space-x-2 my-2">
            <span className="text-3xl font-mono font-extrabold text-slate-100" style={{ color: gaugeColor }}>
              {overall_risk_score}
            </span>
            <span className="text-sm font-mono text-slate-500">/ 100</span>
          </div>

          {/* Assessment Confidence & Completeness */}
          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-graphite-800/80 text-xs">
            <div>
              <div className="text-[11px] text-slate-400 flex items-center justify-between">
                <span>Assessment Confidence</span>
                <span className="font-mono text-pralaya-cyan font-semibold">{model_confidence}%</span>
              </div>
              <div className="w-full bg-graphite-800 h-1.5 rounded mt-1 overflow-hidden">
                <div className="bg-pralaya-cyan h-full rounded" style={{ width: `${model_confidence}%` }} />
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400 flex items-center justify-between">
                <span>Data Completeness</span>
                <span className="font-mono text-emerald-400 font-semibold">{data_completeness}%</span>
              </div>
              <div className="w-full bg-graphite-800 h-1.5 rounded mt-1 overflow-hidden">
                <div className="bg-emerald-400 h-full rounded" style={{ width: `${data_completeness}%` }} />
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-slate-400 bg-graphite-900 px-2 py-1 rounded border border-graphite-800">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-500" />
              <span>{data_freshness}</span>
            </span>
            <span className="text-slate-500">{model_version}</span>
          </div>

          <p className="mt-2 text-[10px] font-mono text-amber-500/90 leading-relaxed">
            RULE-BASED SCORING. This score is calculated by deterministic rules. No trained ML model is used.
          </p>
        </div>

        {/* Explainable AI: Feature Contributions */}
        <div className="p-3.5 rounded-lg bg-graphite-950 border border-graphite-800 space-y-2.5">
          <div className="flex items-center justify-between border-b border-graphite-800 pb-2">
            <div className="flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-pralaya-cyan" />
              <h3 className="text-xs font-mono font-bold text-slate-200 uppercase">
                Why is this location {risk_category.toLowerCase()} risk?
              </h3>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">XAI Drivers</span>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Physical feature contributions from the rule-based scoring model. This is not a trained machine learning model:
          </p>

          <div className="space-y-2.5 mt-2">
            {primary_contributors.map((c, idx) => (
              <div key={idx} className="bg-graphite-900 p-2.5 rounded border border-graphite-800/80">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-200 font-medium truncate max-w-[240px]">{c.display_name}</span>
                  <span className="font-mono font-bold text-pralaya-cyan">+{c.contribution_pct}%</span>
                </div>
                <div className="w-full bg-graphite-800 h-1.5 rounded overflow-hidden mb-1.5">
                  <div
                    className="bg-pralaya-cyan h-full rounded transition-all duration-500"
                    style={{ width: `${Math.min(100, c.contribution_pct)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>Value: <b className="text-slate-200">{c.value} {c.unit}</b></span>
                  <span className="truncate max-w-[150px]" title={c.source}>{c.source.split(' ')[0]}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Physical Component Provenance Breakdown */}
        <div className="space-y-2">
          <h4 className="text-[11px] font-mono text-slate-400 uppercase font-bold px-1">
            Physical Sensor & Remote Sensing Provenance
          </h4>

          {/* Rain Trigger */}
          <div className="p-3 rounded bg-graphite-950 border border-graphite-800 text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-blue-400" />
                <span>Precipitation Driver</span>
              </span>
              <span className="font-mono font-bold text-slate-100">
                {rain_trigger.rainfall_72h_mm ?? '—'} mm / 72h
              </span>
            </div>
            <div className="text-[11px] text-slate-400 space-y-0.5 mt-1 border-t border-graphite-800/60 pt-1">
              <div className="flex justify-between">
                <span>24h Accumulation:</span>
                <span className="font-mono text-slate-200">{rain_trigger.rainfall_24h_mm ?? '—'} mm</span>
              </div>
              <div className="flex justify-between">
                <span>Source:</span>
                <span className="text-slate-300 truncate max-w-[200px]">{rain_trigger.source || 'Open-Meteo'}</span>
              </div>
            </div>
          </div>

          {/* Soil Saturation & Sensor Status */}
          <div className="p-3 rounded bg-graphite-950 border border-graphite-800 text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                <span>Soil Moisture Saturation</span>
              </span>
              <span className="font-mono font-bold text-slate-100">
                {soil_condition.saturation_pct ?? '—'}%
              </span>
            </div>
            <div className="text-[11px] text-slate-400 space-y-0.5 mt-1 border-t border-graphite-800/60 pt-1">
              <div className="flex justify-between gap-2">
                <span>Observation Source:</span>
                <span className="text-emerald-400 truncate max-w-[210px]" title={soil_condition.source || ''}>
                  {soil_condition.source || 'Open-Meteo Soil Moisture'}
                </span>
              </div>
              <div className="flex justify-between text-slate-500 text-[10px]">
                <span>Physical IoT Hardware:</span>
                <span className="font-mono text-amber-500">NOT CONFIGURED</span>
              </div>
            </div>
          </div>

          {/* Terrain Susceptibility */}
          <div className="p-3 rounded bg-graphite-950 border border-graphite-800 text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Mountain className="w-3.5 h-3.5 text-amber-400" />
                <span>Topographical Susceptibility</span>
              </span>
              <span className="font-mono font-bold text-slate-100">
                {terrain_susceptibility.slope_deg ?? '—'}° Slope
              </span>
            </div>
            <div className="text-[11px] text-slate-400 space-y-0.5 mt-1 border-t border-graphite-800/60 pt-1">
              <div className="flex justify-between">
                <span>Elevation:</span>
                <span className="font-mono text-slate-200">{terrain_susceptibility.elevation_m} m</span>
              </div>
              <div className="flex justify-between">
                <span>Roughness Index:</span>
                <span className="font-mono text-slate-200">{terrain_susceptibility.roughness_index}</span>
              </div>
              <div className="flex justify-between">
                <span>Source:</span>
                <span className="text-slate-300">Copernicus DEM 30m / SRTM</span>
              </div>
            </div>
          </div>

          {/* Historical Susceptibility */}
          <div className="p-3 rounded bg-graphite-950 border border-graphite-800 text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
                <span>Historical Landslide Cluster</span>
              </span>
              <span className="font-mono font-bold text-purple-300">
                {historical_susceptibility.distance_km} km
              </span>
            </div>
            <p className="text-[11px] text-slate-300 mt-1 truncate">
              Nearest Scar: <span className="text-slate-100 font-medium">{historical_susceptibility.nearest_event_name}</span>
            </p>
            <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
              <span>Cluster Density: {historical_susceptibility.density_10km} within 10km</span>
              <span>ISRO / NRSC Atlas</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

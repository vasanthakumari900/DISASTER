import React, { useState, useEffect } from 'react';
import { History, X, Play, SkipForward, SkipBack, ShieldAlert, Clock, Database, ChevronRight } from 'lucide-react';
import { apiFetch, apiErrorText } from '../api';

export default function HistoricalReplayModal({ isOpen, onClose }) {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('sikkim_teesta_2023');
  const [replayData, setReplayData] = useState(null);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    apiFetch('/api/replay/events')
      .then(data => {
        setEvents(data.events || []);
      })
      .catch(err => {
        console.error(err);
        setError(apiErrorText(err));
      });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !selectedEventId) return;
    setLoading(true);
    apiFetch(`/api/replay/${encodeURIComponent(selectedEventId)}`)
      .then(data => {
        setReplayData(data);
        setCurrentStepIdx(0);
        setError(null);
      })
      .catch(err => {
        console.error(err);
        setError(apiErrorText(err));
      })
      .finally(() => setLoading(false));
  }, [isOpen, selectedEventId]);

  if (!isOpen) return null;

  const currentStep = replayData?.timeline_steps ? replayData.timeline_steps[currentStepIdx] : null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans">
      <div className="bg-graphite-900 border border-graphite-800 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Banner */}
        <div className="bg-purple-950/80 border-b border-purple-800/80 px-4 py-2 flex items-center justify-between text-purple-300 text-xs font-mono font-bold">
          <div className="flex items-center space-x-2">
            <History className="w-4 h-4 text-purple-400" />
            <span>HISTORICAL DISASTER REPLAY MODE — REAL DOCUMENTED BENCHMARK</span>
          </div>
          <span className="text-[10px] uppercase text-purple-400/80">ISRO NRSC & GSI Calibrated</span>
        </div>

        {/* Header */}
        <div className="p-4 border-b border-graphite-800 flex items-center justify-between bg-graphite-950">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <span>{replayData?.title || 'Historical Replay Mode'}</span>
            </h2>
                            <p className="text-xs text-slate-400 mt-0.5">
              Reconstructs the documented meteorological and slope conditions before major recorded landslide disasters in NER.
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-graphite-800 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Event Selector */}
          <div className="flex flex-wrap gap-2">
            {events.map((ev) => (
              <button
                key={ev.event_id}
                onClick={() => setSelectedEventId(ev.event_id)}
                className={`px-3 py-2 rounded text-xs font-medium transition-all text-left border ${
                  selectedEventId === ev.event_id
                    ? 'bg-purple-950/60 border-purple-500 text-purple-200'
                    : 'bg-graphite-950 border-graphite-800 text-slate-400 hover:border-graphite-700'
                }`}
              >
                <div className="font-bold text-slate-200 truncate">{ev.title}</div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">{ev.state} • {ev.date_range}</div>
              </button>
            ))}
          </div>

          {error && (
            <div className="rounded border border-red-800 bg-red-950/60 p-3 text-xs text-red-200">
              <div className="font-mono font-bold uppercase text-[11px]">Replay data unavailable</div>
              <div className="mt-0.5 break-words">{error}</div>
            </div>
          )}

          {/* Replay Details */}
          {replayData && currentStep && (
            <div className="space-y-4">
              {/* Event Metadata Banner */}
              <div className="bg-graphite-950 p-3.5 rounded-lg border border-graphite-800 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 font-mono text-[10px] uppercase">Epicenter & Corridor</span>
                  <div className="text-slate-200 font-bold mt-0.5">{replayData.epicenter.name}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{replayData.epicenter.lat}°N, {replayData.epicenter.lon}°E</div>
                </div>
                <div>
                  <span className="text-slate-500 font-mono text-[10px] uppercase">Recorded Fatalities</span>
                  <div className="text-pralaya-crimson font-bold font-mono mt-0.5">{replayData.recorded_fatalities} Verified Deaths</div>
                  <div className="text-[10px] text-slate-400 truncate">{replayData.recorded_trigger}</div>
                </div>
                <div>
                  <span className="text-slate-500 font-mono text-[10px] uppercase">Authoritative Sources</span>
                  <div className="text-[11px] text-slate-300 mt-0.5 line-clamp-2">
                    {replayData.historical_sources.join(', ')}
                  </div>
                </div>
              </div>

              {/* Timeline Stepper */}
              <div className="bg-graphite-950 p-4 rounded-lg border border-graphite-800">
                <div className="flex items-center justify-between border-b border-graphite-800 pb-3 mb-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-pralaya-purple font-bold">Timeline Milestone</span>
                    <h3 className="text-sm font-bold text-slate-100 font-mono">{currentStep.timestamp_label}</h3>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      disabled={currentStepIdx === 0}
                      onClick={() => setCurrentStepIdx(currentStepIdx - 1)}
                      className="p-1.5 rounded bg-graphite-900 border border-graphite-800 text-slate-300 hover:text-white disabled:opacity-40"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-mono text-slate-400 px-2">
                      Step {currentStepIdx + 1} of {replayData.timeline_steps.length}
                    </span>
                    <button
                      disabled={currentStepIdx === replayData.timeline_steps.length - 1}
                      onClick={() => setCurrentStepIdx(currentStepIdx + 1)}
                      className="p-1.5 rounded bg-graphite-900 border border-graphite-800 text-slate-300 hover:text-white disabled:opacity-40"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Telemetry Metrics at This Step */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                  <div className="bg-graphite-900 p-2.5 rounded border border-graphite-800">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">24h Rainfall</span>
                    <div className="text-lg font-bold font-mono text-blue-400 mt-0.5">{currentStep.rainfall_24h_mm} mm</div>
                  </div>
                  <div className="bg-graphite-900 p-2.5 rounded border border-graphite-800">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">72h Accumulation</span>
                    <div className="text-lg font-bold font-mono text-blue-300 mt-0.5">{currentStep.rainfall_72h_mm} mm</div>
                  </div>
                  <div className="bg-graphite-900 p-2.5 rounded border border-graphite-800">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">Soil Saturation</span>
                    <div className="text-lg font-bold font-mono text-emerald-400 mt-0.5">{currentStep.soil_saturation_pct}%</div>
                  </div>
                  <div className="bg-graphite-900 p-2.5 rounded border border-graphite-800">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">Model Risk Score</span>
                    <div className={`text-lg font-bold font-mono mt-0.5 ${
                      currentStep.model_risk_category === 'CRITICAL' ? 'text-pralaya-crimson' :
                      currentStep.model_risk_category === 'HIGH' ? 'text-pralaya-orange' : 'text-pralaya-amber'
                    }`}>
                      {currentStep.model_risk_score} / 100
                    </div>
                  </div>
                </div>

                {/* Status & Narrative */}
                <div className="bg-graphite-900 p-3 rounded border border-graphite-800 text-xs">
                  <div className="flex items-center space-x-2 mb-1.5">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800 font-bold uppercase">
                      {currentStep.system_status}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">Assessment Confidence: {currentStep.model_confidence}%</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed text-xs">
                    {currentStep.narrative}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

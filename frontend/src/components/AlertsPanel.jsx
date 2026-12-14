import React, { useState } from 'react';
import { ShieldAlert, AlertCircle, ChevronUp, ChevronDown, CheckCircle2, ArrowRight } from 'lucide-react';

export default function AlertsPanel({ alerts = [], onSelectAlertLocation, apiOnline = null }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`bg-graphite-900 border-t border-graphite-800 transition-all duration-300 flex flex-col z-20 shadow-2xl ${
      collapsed ? 'h-10' : 'h-48'
    }`}>
      {/* Alert Header Bar */}
      <div
        onClick={() => setCollapsed(!collapsed)}
        className="h-10 bg-graphite-950 px-4 flex items-center justify-between cursor-pointer border-b border-graphite-800 select-none hover:bg-graphite-900"
      >
        <div className="flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-pralaya-crimson animate-pulse" />
          <span className="text-xs font-mono uppercase font-bold text-slate-200">
            Active Warning & Early Warning Feed
          </span>
          <span className="text-xs font-mono font-bold px-1.5 py-0.2 rounded bg-red-950 text-pralaya-crimson border border-red-800">
            {apiOnline === false ? 'Feed unavailable' : `${alerts.length} Active`}
          </span>
        </div>

        <div className="flex items-center space-x-2 text-xs text-slate-400">
          <span className="text-[11px] font-mono hidden sm:inline">Priority Sorted • Rule-Based Risk Engine Feed</span>
          {collapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </div>

      {/* Alert Content List */}
      {!collapsed && (
        <div className="flex-1 overflow-x-auto p-3 flex space-x-3">
          {alerts.length === 0 ? (
            apiOnline === false ? (
              <div className="flex items-center justify-center w-full text-xs text-red-300 font-mono">
                <ShieldAlert className="w-4 h-4 mr-2 text-pralaya-crimson" />
                ALERT FEED UNAVAILABLE. THE BACKEND API DID NOT ANSWER. NO ALERT STATUS IS CLAIMED.
              </div>
            ) : (
              <div className="flex items-center justify-center w-full text-xs text-slate-500 font-mono">
                <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-500" />
                NO CRITICAL ALERTS DETECTED AT PRESENT. ENVIRONMENTAL PARAMETERS ARE BELOW WARNING THRESHOLDS.
              </div>
            )
          ) : (
            alerts.map((alert, idx) => {
              const isCrit = alert.priority_level === 1;
              const isHigh = alert.priority_level === 2;
              const borderColor = isCrit ? 'border-pralaya-crimson/50' : isHigh ? 'border-pralaya-orange/50' : 'border-pralaya-amber/50';
              const badgeBg = isCrit ? 'bg-red-950 text-red-400' : isHigh ? 'bg-orange-950 text-orange-400' : 'bg-amber-950 text-amber-400';

              return (
                <div
                  key={idx}
                  onClick={() => onSelectAlertLocation && onSelectAlertLocation(alert)}
                  className={`min-w-[340px] max-w-[380px] bg-graphite-950 p-3 rounded-lg border ${borderColor} hover:border-pralaya-cyan cursor-pointer transition-all flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${badgeBg}`}>
                        PRIORITY {alert.priority_level} • {alert.alert_type.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">{alert.state}</span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-100 truncate mt-1">
                      {alert.location_name || alert.district}
                    </h4>

                    <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">
                      {alert.trigger}
                    </p>
                  </div>

                  <div className="mt-2 pt-2 border-t border-graphite-800/80 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span className="truncate max-w-[240px] text-emerald-400">
                      {alert.recommended_response}
                    </span>
                    <span className="text-pralaya-cyan hover:underline flex items-center gap-0.5">
                      Inspect <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

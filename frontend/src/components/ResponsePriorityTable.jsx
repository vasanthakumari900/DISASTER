import React from 'react';
import { ShieldAlert, AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function ResponsePriorityTable({ riskNodes = [], onInspectNode }) {
  // Sort nodes by risk score descending
  const prioritizedNodes = [...riskNodes]
    .filter(n => n.overall_risk_score >= 50.0)
    .sort((a, b) => b.overall_risk_score - a.overall_risk_score)
    .slice(0, 6);

  return (
    <div className="bg-graphite-950 p-4 rounded-lg border border-graphite-800 space-y-3 font-sans">
      <div className="flex items-center justify-between border-b border-graphite-800 pb-2">
        <div className="flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-pralaya-crimson" />
          <h3 className="text-xs font-mono font-bold text-slate-200 uppercase">
            Disaster Response Prioritization Index
          </h3>
        </div>
        <span className="text-[10px] font-mono text-slate-400">Explainable Priority Tiers</span>
      </div>

      <div className="space-y-2">
        {prioritizedNodes.length === 0 ? (
          <p className="text-xs text-slate-500 font-mono py-2">No active corridors currently requiring Priority 1 or 2 deployment.</p>
        ) : (
          prioritizedNodes.map((node, idx) => {
            const isCrit = node.risk_category === 'CRITICAL';
            const priorityNum = isCrit ? 1 : 2;
            const priorityBadge = isCrit ? 'bg-red-950 text-red-400 border-red-800' : 'bg-orange-950 text-orange-400 border-orange-800';

            // Explainable Reason
            const reasonParts = [];
            if (node.overall_risk_score >= 80) reasonParts.push(`Critical Landslide Risk (${node.overall_risk_score}/100)`);
            else reasonParts.push(`High Landslide Risk (${node.overall_risk_score}/100)`);

            if (node.features_used?.slope_degrees >= 38) reasonParts.push(`Steep topography (${node.features_used.slope_degrees}°)`);
            if (node.corridor_id) reasonParts.push(`Arterial Lifeline Exposure (${node.corridor_id.toUpperCase()})`);

            return (
              <div
                key={node.node_id}
                onClick={() => onInspectNode && onInspectNode(node.node_id)}
                className="bg-graphite-900 p-2.5 rounded border border-graphite-800/80 hover:border-pralaya-cyan cursor-pointer transition-all flex flex-col md:flex-row md:items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded uppercase border ${priorityBadge}`}>
                      Priority {priorityNum}
                    </span>
                    <span className="text-xs font-bold text-slate-100">{node.location_name}</span>
                    <span className="text-[10px] font-mono text-slate-400">({node.state})</span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1">
                    <b className="text-pralaya-cyan font-mono">Why Priority {priorityNum}:</b> {reasonParts.join(' • ')}
                  </p>
                </div>

                <div className="flex items-center space-x-3 text-xs font-mono">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase">Risk Index</span>
                    <div className="font-bold text-pralaya-crimson">{node.overall_risk_score}</div>
                  </div>
                  <button className="text-pralaya-cyan hover:underline text-[11px] flex items-center gap-0.5">
                    <span>Inspect</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

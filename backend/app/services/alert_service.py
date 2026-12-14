from datetime import datetime, timezone
from typing import List, Dict, Any
from app.services.terrain_service import NER_TERRAIN_NODES
from app.services.risk_engine import RuleBasedRiskEngine

class AlertService:
    @classmethod
    async def get_active_alerts(cls) -> List[Dict[str, Any]]:
        """
        Generates real actionable alerts directly from rule-based risk assessments and configured thresholds.
        Never fabricates synthetic alerts.
        """
        alerts = []
        now_iso = datetime.now(timezone.utc).isoformat()

        # Check key vulnerable nodes across the region
        for node in NER_TERRAIN_NODES:
            try:
                assessment = await RuleBasedRiskEngine.evaluate_node_risk(node["node_id"])
                risk = assessment["overall_risk_score"]
                category = assessment["risk_category"]

                if category == "CRITICAL":
                    alerts.append({
                        "alert_id": f"ALT-NER-CRT-{node['node_id']}",
                        "state": assessment["state"],
                        "district": assessment["district"],
                        "location_name": assessment["location_name"],
                        "lat": assessment["coordinates"]["lat"],
                        "lon": assessment["coordinates"]["lon"],
                        "alert_type": "CRITICAL_RISK",
                        "risk_score": risk,
                        "priority_level": 1,
                        "trigger": f"Slope ({node['slope_deg']}°) with {assessment['rain_trigger']['rainfall_72h_mm']}mm 72h precipitation & {assessment['soil_condition']['saturation_pct']}% soil saturation.",
                        "timestamp": now_iso,
                        "source": f"PRALAYA Rule-Based Risk Engine {RuleBasedRiskEngine.MODEL_VERSION}",
                        "risk_context": f"Extreme slope instability detected along {node.get('corridor_id', 'local corridor').upper()}. High probability of immediate rockfall or debris flow.",
                        "recommended_response": "IMMEDIATE EVACUATION of downslope dwellings. Halt non-essential transit along highway segment. Dispatch SDRF reconnaissance team.",
                        "status": "ACTIVE"
                    })
                elif category == "HIGH":
                    alerts.append({
                        "alert_id": f"ALT-NER-HGH-{node['node_id']}",
                        "state": assessment["state"],
                        "district": assessment["district"],
                        "location_name": assessment["location_name"],
                        "lat": assessment["coordinates"]["lat"],
                        "lon": assessment["coordinates"]["lon"],
                        "alert_type": "HIGH_RISK",
                        "risk_score": risk,
                        "priority_level": 2,
                        "trigger": f"Antecedent precipitation ({assessment['rain_trigger']['rainfall_72h_mm']}mm) approaching critical threshold on steep {node['slope_deg']}° slope.",
                        "timestamp": now_iso,
                        "source": f"PRALAYA Rule-Based Risk Engine {RuleBasedRiskEngine.MODEL_VERSION}",
                        "risk_context": "Elevated pore-water pressure and terrain roughness indicate progressive soil creep.",
                        "recommended_response": "Issue advisory to highway patrol. Restrict heavy commercial vehicles. Prepare emergency shelters.",
                        "status": "ACTIVE"
                    })
                elif category == "MODERATE" and node["slope_deg"] >= 35.0:
                    alerts.append({
                        "alert_id": f"ALT-NER-WTC-{node['node_id']}",
                        "state": assessment["state"],
                        "district": assessment["district"],
                        "location_name": assessment["location_name"],
                        "lat": assessment["coordinates"]["lat"],
                        "lon": assessment["coordinates"]["lon"],
                        "alert_type": "WATCH",
                        "risk_score": risk,
                        "priority_level": 3,
                        "trigger": f"Continuous precipitation monitored over steep terrain ({node['slope_deg']}°).",
                        "timestamp": now_iso,
                        "source": "PRALAYA Early Watch Protocol",
                        "risk_context": "Vulnerability heightened if rainfall intensifies over the next 12 hours.",
                        "recommended_response": "Monitor live radar nowcasts. Check roadside drainage culverts for debris blockage.",
                        "status": "ACTIVE"
                    })
            except Exception:
                continue

        # Sort by priority (1 is most urgent)
        alerts.sort(key=lambda x: x["priority_level"])
        return alerts

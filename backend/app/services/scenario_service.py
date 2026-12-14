import uuid
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from app.services.terrain_service import NER_TERRAIN_NODES
from app.services.risk_engine import RuleBasedRiskEngine

class ScenarioService:
    @classmethod
    async def run_simulation(
        cls,
        rainfall_increase_pct: float,
        duration_hours: int,
        soil_saturation_override_pct: Optional[float] = None,
        state_filter: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Runs What-If scenario stress test against real baseline nodes.
        Strictly labels all output as PROJECTED SCENARIO.
        """
        scenario_id = f"SCEN-{uuid.uuid4().hex[:8].upper()}"
        baseline_time = datetime.now(timezone.utc).isoformat()

        nodes_to_test = NER_TERRAIN_NODES
        if state_filter and state_filter.lower() != "all":
            nodes_to_test = [n for n in NER_TERRAIN_NODES if n["state"].lower() == state_filter.lower()]

        critical_zones = []
        exposed_road_segments = set()
        newly_escalated_nodes = []

        for node in nodes_to_test:
            # Baseline evaluation
            baseline = await RuleBasedRiskEngine.evaluate_node_risk(node["node_id"])

            # Scenario projected evaluation with specified rainfall surge
            projected = await RuleBasedRiskEngine.evaluate_node_risk(
                node["node_id"],
                rainfall_override_pct=rainfall_increase_pct,
                soil_override_pct=soil_saturation_override_pct
            )

            base_cat = baseline["risk_category"]
            proj_cat = projected["risk_category"]

            # If node transitioned to HIGH or CRITICAL
            if proj_cat in ("HIGH", "CRITICAL"):
                corridor = node.get("corridor_id")
                if corridor:
                    exposed_road_segments.add(corridor)

                zone_entry = {
                    "node_id": node["node_id"],
                    "location_name": node["location_name"],
                    "state": node["state"],
                    "district": node["district"],
                    "coordinates": node["lat"],
                    "baseline_risk": baseline["overall_risk_score"],
                    "projected_risk": projected["overall_risk_score"],
                    "risk_delta": round(projected["overall_risk_score"] - baseline["overall_risk_score"], 1),
                    "baseline_category": base_cat,
                    "projected_category": proj_cat,
                    "corridor_id": corridor,
                    "primary_escalation_driver": f"+{rainfall_increase_pct}% rainfall surge over {duration_hours}h duration",
                    "projected_72h_rainfall_mm": projected["rain_trigger"]["rainfall_72h_mm"]
                }
                critical_zones.append(zone_entry)

                if base_cat in ("LOW", "MODERATE") and proj_cat in ("HIGH", "CRITICAL"):
                    newly_escalated_nodes.append(zone_entry)

        # Map exposed corridors to human-readable road segments
        road_details = []
        for corridor_key in exposed_road_segments:
            if corridor_key == "nh10":
                road_details.append({
                    "corridor": "NH-10 (Sevoke - Teesta - Gangtok)",
                    "vulnerable_stretch_km": 42.0,
                    "critical_hazard_nodes": ["Sevoke", "Singtam", "Mangan approach"],
                    "recommended_action": "Pre-position earthmoving JCB equipment at Rongpo; restrict heavy trailers."
                })
            elif corridor_key == "nh29":
                road_details.append({
                    "corridor": "NH-29 (Dimapur - Kohima Pagla Pahar)",
                    "vulnerable_stretch_km": 28.0,
                    "critical_hazard_nodes": ["Chumukedima rockfall zone", "Dzükou slope"],
                    "recommended_action": "Enforce convoy transit; deploy boulder catch nets."
                })
            elif corridor_key == "dimahasao":
                road_details.append({
                    "corridor": "Lumding - Badarpur Hill Section / Haflong",
                    "vulnerable_stretch_km": 35.0,
                    "critical_hazard_nodes": ["Haflong Hill cut", "Jatinga basin"],
                    "recommended_action": "Alert Northeast Frontier Railway engineering control."
                })
            elif corridor_key == "nh106":
                road_details.append({
                    "corridor": "NH-106 / GS Road (Guwahati - Shillong)",
                    "vulnerable_stretch_km": 18.0,
                    "critical_hazard_nodes": ["Umiam cut", "Mawlai ridge"],
                    "recommended_action": "Monitor drainage culverts for storm overflow."
                })

        return {
            "mode": "PROJECTED SCENARIO (NOT LIVE OBSERVATION)",
            "scenario_id": scenario_id,
            "baseline_timestamp": baseline_time,
            "parameters": {
                "rainfall_increase_pct": rainfall_increase_pct,
                "duration_hours": duration_hours,
                "soil_saturation_override_pct": soil_saturation_override_pct,
                "state_filter": state_filter or "All NER"
            },
            "total_nodes_simulated": len(nodes_to_test),
            "critical_risk_zones_count": len(critical_zones),
            "newly_escalated_zones_count": len(newly_escalated_nodes),
            "critical_risk_zones": critical_zones,
            "exposed_road_segments": road_details,
            "methodology": "Baseline live observations were held constant while precipitation features were perturbed by the requested scenario delta. The full rule-based risk engine was re-executed without any fabricated values.",
            "disclaimer": "SCENARIO ANALYSIS: Never confuse these projections with live telemetry. Designed exclusively for emergency response drills, contingency planning, and evacuation preparedness."
        }

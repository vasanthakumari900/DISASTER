import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["platform"] == "PRALAYA AI"
    assert "SIH26001" in data["theme"] or "Disaster Management" in data["tagline"] or "PRALAYA" in data["platform"]
    assert data["zero_mock_policy"] == "STRICT_ENFORCEMENT (No randomly generated disaster values)"

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "HEALTHY"
    assert data["zero_mock_enforcement"] is True
    assert len(data["active_ner_states"]) == 8

def test_data_sources_provenance():
    response = client.get("/api/sources")
    assert response.status_code == 200
    data = response.json()
    assert data["count"] >= 5
    # Verify every source has required audit fields
    for s in data["sources"]:
        assert "source_name" in s
        assert "provider" in s
        assert "endpoint" in s
        assert "availability_status" in s
        assert "refresh_interval" in s
        assert "geographic_coverage" in s

def test_terrain_nodes():
    response = client.get("/api/terrain/nodes")
    assert response.status_code == 200
    data = response.json()
    assert data["count"] >= 15
    first_node = data["nodes"][0]
    assert "elevation_m" in first_node
    assert "slope_deg" in first_node
    assert "roughness_index" in first_node

def test_historical_landslides():
    response = client.get("/api/landslides/historical")
    assert response.status_code == 200
    data = response.json()
    assert data["count"] >= 8
    first_event = data["events"][0]
    assert "event_id" in first_event
    assert "event_name" in first_event
    assert "trigger" in first_event
    assert "source" in first_event

def test_location_intelligence_inspect():
    response = client.get("/api/risk/inspect/SK-001")
    assert response.status_code == 200
    data = response.json()
    assert data["location_name"] == "Gangtok - Ranipool Ridge"
    assert 0.0 <= data["overall_risk_score"] <= 100.0
    assert data["risk_category"] in ("LOW", "MODERATE", "HIGH", "CRITICAL")
    assert "primary_contributors" in data
    assert len(data["primary_contributors"]) >= 3
    # Check that each contributor has source and unit
    for c in data["primary_contributors"]:
        assert "unit" in c
        assert "source" in c
        assert "contribution_pct" in c

def test_what_if_scenario_simulation():
    payload = {
        "rainfall_increase_pct": 50.0,
        "duration_hours": 6,
        "state_filter": "Sikkim"
    }
    response = client.post("/api/scenarios/simulate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["mode"] == "PROJECTED SCENARIO (NOT LIVE OBSERVATION)"
    assert "disclaimer" in data
    assert data["parameters"]["rainfall_increase_pct"] == 50.0

def test_routing_safe_analysis():
    response = client.get("/api/routes/calculate?corridor=sevoke_gangtok")
    assert response.status_code == 200
    data = response.json()
    assert "fastest_route" in data
    assert "lower_risk_route" in data
    assert "Lower Risk Route" in data["disclaimer"] or "CRITICAL" in data["disclaimer"]

def test_historical_replay():
    response = client.get("/api/replay/events")
    assert response.status_code == 200
    events = response.json()["events"]
    assert len(events) >= 3

    detail_res = client.get("/api/replay/sikkim_teesta_2023")
    assert detail_res.status_code == 200
    detail = detail_res.json()
    assert "timeline_steps" in detail
    assert len(detail["timeline_steps"]) == 4

def test_field_report_submission_and_verification():
    report_payload = {
        "reporter_name": "SIH Evaluator",
        "state": "Sikkim",
        "district": "East Sikkim",
        "lat": 27.33,
        "lon": 88.60,
        "location_description": "Near Ranipool Bypass",
        "incident_category": "SLOPE_MOVEMENT",
        "description": "Small rock fragments rolling onto road shoulder after localized rain."
    }
    submit_res = client.post("/api/field-reports", json=report_payload)
    assert submit_res.status_code == 200
    created = submit_res.json()["report"]
    report_id = created["report_id"]
    assert created["status"] == "UNVERIFIED"

    # Verify report by authority
    verify_res = client.post(f"/api/field-reports/{report_id}/verify?action=VERIFY&reviewer=District%20Collector")
    assert verify_res.status_code == 200
    assert verify_res.json()["report"]["status"] == "VERIFIED"

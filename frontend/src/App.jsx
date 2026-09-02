import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import GisMap from './components/GisMap';
import LocationInspector from './components/LocationInspector';
import AlertsPanel from './components/AlertsPanel';
import ResponsePriorityTable from './components/ResponsePriorityTable';
import ScenarioSimulatorModal from './components/ScenarioSimulatorModal';
import HistoricalReplayModal from './components/HistoricalReplayModal';
import FieldReportModal from './components/FieldReportModal';
import SafeRouteModal from './components/SafeRouteModal';
import DataSourceTransparencyModal from './components/DataSourceTransparencyModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('map');
  const [selectedState, setSelectedState] = useState('all');
  const [alarmMuted, setAlarmMuted] = useState(true);

  // Data states
  const [riskNodes, setRiskNodes] = useState([]);
  const [historicalEvents, setHistoricalEvents] = useState([]);
  const [infrastructure, setInfrastructure] = useState([]);
  const [fieldReports, setFieldReports] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [selectedNodeId, setSelectedNodeId] = useState('SK-001');
  const [selectedNodeData, setSelectedNodeData] = useState(null);
  const [lastSyncTime, setLastSyncTime] = useState(new Date().toLocaleTimeString());

  // Fetch Risk Grid
  const loadRiskGrid = async (state) => {
    try {
      const url = state && state !== 'all' ? `/api/risk/grid?state=${state}` : '/api/risk/grid';
      const res = await fetch(url);
      const data = await res.json();
      setRiskNodes(data.assessments || []);
      setLastSyncTime(new Date().toLocaleTimeString());
    } catch (e) {
      console.error("Failed to load risk grid:", e);
    }
  };

  // Fetch Historical Landslides
  const loadHistorical = async (state) => {
    try {
      const url = state && state !== 'all' ? `/api/landslides/historical?state=${state}` : '/api/landslides/historical';
      const res = await fetch(url);
      const data = await res.json();
      setHistoricalEvents(data.events || []);
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch Infrastructure
  const loadInfrastructure = async (state) => {
    try {
      const url = state && state !== 'all' ? `/api/infrastructure?state=${state}` : '/api/infrastructure';
      const res = await fetch(url);
      const data = await res.json();
      setInfrastructure(data.assets || []);
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch Field Reports
  const loadFieldReports = async (state) => {
    try {
      const url = state && state !== 'all' ? `/api/field-reports?state=${state}` : '/api/field-reports';
      const res = await fetch(url);
      const data = await res.json();
      setFieldReports(data.reports || []);
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch Alerts
  const loadAlerts = async () => {
    try {
      const res = await fetch('/api/alerts');
      const data = await res.json();
      setAlerts(data.active_alerts || []);
    } catch (e) {
      console.error(e);
    }
  };

  // Inspect specific node
  const inspectNode = async (nodeId) => {
    setSelectedNodeId(nodeId);
    try {
      const res = await fetch(`/api/risk/inspect/${nodeId}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedNodeData(data);
      }
    } catch (e) {
      console.error("Failed to inspect node:", e);
    }
  };

  // Initial Load
  useEffect(() => {
    loadRiskGrid(selectedState);
    loadHistorical(selectedState);
    loadInfrastructure(selectedState);
    loadFieldReports(selectedState);
    loadAlerts();
    inspectNode(selectedNodeId);

    // Auto-refresh interval every 30 seconds for live data
    const timer = setInterval(() => {
      loadRiskGrid(selectedState);
      loadAlerts();
    }, 30000);

    return () => clearInterval(timer);
  }, [selectedState]);

  return (
    <div className="flex flex-col h-screen w-screen bg-graphite-950 text-slate-100 overflow-hidden select-none font-sans">
      {/* Top Operations Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedState={selectedState}
        setSelectedState={setSelectedState}
        alarmMuted={alarmMuted}
        setAlarmMuted={setAlarmMuted}
        lastSyncTime={lastSyncTime}
        activeAlertCount={alerts.length}
      />

      {/* Main Operations Body */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* Left/Center GIS Map Canvas */}
        <div className="flex-1 h-full relative">
          <GisMap
            riskNodes={riskNodes}
            historicalEvents={historicalEvents}
            infrastructure={infrastructure}
            fieldReports={fieldReports}
            selectedNodeId={selectedNodeId}
            onSelectNode={(nodeId) => inspectNode(nodeId)}
            selectedState={selectedState}
          />
        </div>

        {/* Right Location Intelligence Panel */}
        {selectedNodeData && (
          <LocationInspector
            nodeData={selectedNodeData}
            onClose={() => setSelectedNodeData(null)}
          />
        )}
      </div>

      {/* Bottom Live Alerts Feed */}
      <AlertsPanel
        alerts={alerts}
        onSelectAlertLocation={(alert) => {
          // If alert matches a node id
          const found = riskNodes.find(n => n.lat === alert.lat && n.lon === alert.lon);
          if (found) inspectNode(found.node_id);
        }}
      />

      {/* Modals for Specialized Modes */}
      <ScenarioSimulatorModal
        isOpen={activeTab === 'scenario'}
        onClose={() => setActiveTab('map')}
      />

      <HistoricalReplayModal
        isOpen={activeTab === 'replay'}
        onClose={() => setActiveTab('map')}
      />

      <SafeRouteModal
        isOpen={activeTab === 'routes'}
        onClose={() => setActiveTab('map')}
      />

      <FieldReportModal
        isOpen={activeTab === 'reports'}
        onClose={() => setActiveTab('map')}
        onReportSubmitted={() => {
          loadFieldReports(selectedState);
        }}
      />

      <DataSourceTransparencyModal
        isOpen={activeTab === 'sources'}
        onClose={() => setActiveTab('map')}
      />
    </div>
  );
}

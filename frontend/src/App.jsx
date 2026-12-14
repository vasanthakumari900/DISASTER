import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import GisMap from './components/GisMap';
import LocationInspector from './components/LocationInspector';
import AlertsPanel from './components/AlertsPanel';
import ScenarioSimulatorModal from './components/ScenarioSimulatorModal';
import HistoricalReplayModal from './components/HistoricalReplayModal';
import FieldReportModal from './components/FieldReportModal';
import SafeRouteModal from './components/SafeRouteModal';
import DataSourceTransparencyModal from './components/DataSourceTransparencyModal';
import { apiFetch, apiErrorText } from './api';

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
  const [lastSyncTime, setLastSyncTime] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [apiOnline, setApiOnline] = useState(null);

  // Fetch Risk Grid
  const loadRiskGrid = async (state) => {
    try {
      const query = state && state !== 'all' ? `?state=${encodeURIComponent(state)}` : '';
      const data = await apiFetch(`/api/risk/grid${query}`);
      setRiskNodes(data.assessments || []);
      setLastSyncTime(new Date().toLocaleTimeString());
      setApiError(null);
      setApiOnline(true);
    } catch (e) {
      console.error('Failed to load risk grid:', e);
      setApiError(apiErrorText(e));
      setApiOnline(false);
    }
  };

  // Fetch Historical Landslides
  const loadHistorical = async (state) => {
    try {
      const query = state && state !== 'all' ? `?state=${encodeURIComponent(state)}` : '';
      const data = await apiFetch(`/api/landslides/historical${query}`);
      setHistoricalEvents(data.events || []);
    } catch (e) {
      console.error('Failed to load historical landslides:', e);
    }
  };

  // Fetch Infrastructure
  const loadInfrastructure = async (state) => {
    try {
      const query = state && state !== 'all' ? `?state=${encodeURIComponent(state)}` : '';
      const data = await apiFetch(`/api/infrastructure${query}`);
      setInfrastructure(data.assets || []);
    } catch (e) {
      console.error('Failed to load infrastructure:', e);
    }
  };

  // Fetch Field Reports
  const loadFieldReports = async (state) => {
    try {
      const query = state && state !== 'all' ? `?state=${encodeURIComponent(state)}` : '';
      const data = await apiFetch(`/api/field-reports${query}`);
      setFieldReports(data.reports || []);
    } catch (e) {
      console.error('Failed to load field reports:', e);
    }
  };

  // Fetch Alerts
  const loadAlerts = async () => {
    try {
      const data = await apiFetch('/api/alerts');
      setAlerts(data.active_alerts || []);
    } catch (e) {
      console.error('Failed to load alerts:', e);
    }
  };

  // Inspect specific node
  const inspectNode = async (nodeId) => {
    setSelectedNodeId(nodeId);
    try {
      const data = await apiFetch(`/api/risk/inspect/${encodeURIComponent(nodeId)}`);
      setSelectedNodeData(data);
    } catch (e) {
      console.error('Failed to inspect node:', e);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        apiOnline={apiOnline}
      />

      {/* Main Operations Body */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* Left/Center GIS Map Canvas */}
        <div className="flex-1 h-full relative min-w-0">
          <GisMap
            riskNodes={riskNodes}
            historicalEvents={historicalEvents}
            infrastructure={infrastructure}
            fieldReports={fieldReports}
            selectedNodeId={selectedNodeId}
            onSelectNode={(nodeId) => inspectNode(nodeId)}
            selectedState={selectedState}
            apiError={apiError}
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
        apiOnline={apiOnline}
        onSelectAlertLocation={(alert) => {
          const found = riskNodes.find((n) => n.coordinates?.lat === alert.lat && n.coordinates?.lon === alert.lon);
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

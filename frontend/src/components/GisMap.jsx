import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, Eye, EyeOff, MapPin, AlertTriangle, Hospital, ShieldCheck, Camera } from 'lucide-react';

export default function GisMap({
  riskNodes = [],
  historicalEvents = [],
  infrastructure = [],
  fieldReports = [],
  selectedNodeId,
  onSelectNode,
  selectedState = "all"
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layersRef = useRef({
    riskLayer: null,
    historyLayer: null,
    infraLayer: null,
    reportsLayer: null,
    corridorsLayer: null
  });

  const [visibleLayers, setVisibleLayers] = useState({
    risk: true,
    history: true,
    infra: true,
    reports: true,
    corridors: true
  });

  // State centers mapping for quick zoom
  const stateCoordinates = {
    all: { center: [25.8, 93.2], zoom: 7 },
    sikkim: { center: [27.45, 88.55], zoom: 9 },
    meghalaya: { center: [25.55, 91.85], zoom: 9 },
    assam: { center: [25.95, 92.80], zoom: 8 },
    arunachal_pradesh: { center: [27.50, 93.80], zoom: 8 },
    nagaland: { center: [25.85, 94.10], zoom: 9 },
    manipur: { center: [24.85, 93.80], zoom: 9 },
    mizoram: { center: [23.40, 92.75], zoom: 9 },
    tripura: { center: [23.85, 91.50], zoom: 9 },
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [25.8, 93.2],
        zoom: 7,
        zoomControl: false,
        attributionControl: false
      });

      // Professional Dark CartoDB basemap
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd',
        attribution: '&copy; CartoDB &copy; OpenStreetMap'
      }).addTo(map);

      // Custom Zoom control at bottom right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Attribution
      L.control.attribution({ position: 'bottomleft', prefix: 'PRALAYA AI GIS Engine • NRSC/IMD/SRTM' }).addTo(map);

      // Initialize layer groups
      layersRef.current.riskLayer = L.layerGroup().addTo(map);
      layersRef.current.historyLayer = L.layerGroup().addTo(map);
      layersRef.current.infraLayer = L.layerGroup().addTo(map);
      layersRef.current.reportsLayer = L.layerGroup().addTo(map);
      layersRef.current.corridorsLayer = L.layerGroup().addTo(map);

      mapInstanceRef.current = map;
    }

    return () => {
      // Cleanup handled on unmount
    };
  }, []);

  // Update zoom when selectedState changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const target = stateCoordinates[selectedState] || stateCoordinates.all;
    mapInstanceRef.current.flyTo(target.center, target.zoom, { duration: 1.2 });
  }, [selectedState]);

  // Render Risk Nodes
  useEffect(() => {
    if (!mapInstanceRef.current || !layersRef.current.riskLayer) return;
    const layer = layersRef.current.riskLayer;
    layer.clearLayers();

    if (!visibleLayers.risk) return;

    riskNodes.forEach(node => {
      const { coordinates, overall_risk_score, risk_category, location_name, node_id } = node;
      if (!coordinates || !coordinates.lat || !coordinates.lon) return;

      let color = '#10b981'; // LOW
      let pulse = false;
      if (risk_category === 'CRITICAL') {
        color = '#ef4444';
        pulse = true;
      } else if (risk_category === 'HIGH') {
        color = '#f97316';
      } else if (risk_category === 'MODERATE') {
        color = '#f59e0b';
      }

      const isSelected = selectedNodeId === node_id;
      const radius = isSelected ? 14 : 9;

      const circle = L.circleMarker([coordinates.lat, coordinates.lon], {
        radius: radius,
        fillColor: color,
        color: isSelected ? '#ffffff' : (pulse ? '#fee2e2' : color),
        weight: isSelected ? 3 : 1.5,
        opacity: 0.9,
        fillOpacity: 0.85
      });

      const popupContent = `
        <div class="font-sans">
          <div class="flex items-center justify-between gap-2 border-b border-graphite-700 pb-1 mb-1">
            <span class="font-mono text-[11px] text-pralaya-cyan font-bold">${node_id}</span>
            <span class="text-[10px] font-bold px-1.5 py-0.5 rounded" style="background:${color}33; color:${color}; border: 1px solid ${color}66">${risk_category}</span>
          </div>
          <p class="text-xs font-semibold text-slate-100 mb-1">${location_name}</p>
          <div class="text-[11px] text-slate-300 space-y-0.5">
            <div>Risk Index: <span class="font-mono font-bold text-slate-100">${overall_risk_score} / 100</span></div>
            <div>Slope: <span class="font-mono">${node.features_used?.slope_degrees || '—'}°</span></div>
            <div>72h Rain: <span class="font-mono">${node.rain_trigger?.rainfall_72h_mm || '0'} mm</span></div>
          </div>
          <div class="mt-2 pt-1 border-t border-graphite-700/60 text-[10px] text-pralaya-cyan flex items-center gap-1 font-mono">
            <span>Click node for Deep XAI Provenance →</span>
          </div>
        </div>
      `;

      circle.bindPopup(popupContent);
      circle.on('click', () => {
        onSelectNode(node_id);
      });

      circle.addTo(layer);
    });
  }, [riskNodes, visibleLayers.risk, selectedNodeId, onSelectNode]);

  // Render Historical Landslides
  useEffect(() => {
    if (!mapInstanceRef.current || !layersRef.current.historyLayer) return;
    const layer = layersRef.current.historyLayer;
    layer.clearLayers();

    if (!visibleLayers.history) return;

    historicalEvents.forEach(ev => {
      if (!ev.lat || !ev.lon) return;

      const marker = L.circleMarker([ev.lat, ev.lon], {
        radius: 6,
        fillColor: '#a855f7', // Purple
        color: '#d8b4fe',
        weight: 1,
        opacity: 0.8,
        fillOpacity: 0.75
      });

      marker.bindPopup(`
        <div class="font-sans">
          <div class="text-[10px] font-mono text-pralaya-purple uppercase font-bold">ISRO/NRSC Historical Record</div>
          <div class="text-xs font-semibold text-slate-100 mt-0.5">${ev.event_name}</div>
          <div class="text-[11px] text-slate-300 mt-1">Date: <span class="font-mono text-slate-100">${ev.event_date}</span></div>
          <div class="text-[11px] text-slate-300">Fatalities: <span class="font-mono text-pralaya-crimson">${ev.fatalities}</span></div>
          <div class="text-[10px] text-slate-400 mt-1">Source: ${ev.source}</div>
        </div>
      `);

      marker.addTo(layer);
    });
  }, [historicalEvents, visibleLayers.history]);

  // Render Infrastructure (Hospitals & Emergency Rescue)
  useEffect(() => {
    if (!mapInstanceRef.current || !layersRef.current.infraLayer) return;
    const layer = layersRef.current.infraLayer;
    layer.clearLayers();

    if (!visibleLayers.infra) return;

    infrastructure.forEach(item => {
      if (!item.lat || !item.lon) return;

      const isHospital = item.asset_type === 'HOSPITAL';
      const color = isHospital ? '#06b6d4' : '#3b82f6';

      const marker = L.circleMarker([item.lat, item.lon], {
        radius: 5,
        fillColor: color,
        color: '#ffffff',
        weight: 1,
        fillOpacity: 0.8
      });

      marker.bindPopup(`
        <div class="font-sans">
          <span class="text-[10px] font-mono uppercase px-1 py-0.5 rounded bg-cyan-950 text-pralaya-cyan border border-cyan-800">
            ${isHospital ? 'Healthcare Facility' : 'Emergency Center'}
          </span>
          <div class="text-xs font-semibold text-slate-100 mt-1">${item.name}</div>
          <div class="text-[11px] text-slate-300 mt-0.5">Capacity: <span class="font-mono">${item.capacity || 'Operational'}</span></div>
          <div class="text-[10px] text-slate-400 mt-1">Corridor: ${item.highway_code || 'State Highway'}</div>
        </div>
      `);

      marker.addTo(layer);
    });
  }, [infrastructure, visibleLayers.infra]);

  // Render Verified Field Reports
  useEffect(() => {
    if (!mapInstanceRef.current || !layersRef.current.reportsLayer) return;
    const layer = layersRef.current.reportsLayer;
    layer.clearLayers();

    if (!visibleLayers.reports) return;

    fieldReports.forEach(report => {
      if (!report.lat || !report.lon) return;

      const isVerified = report.status === 'VERIFIED';
      const color = isVerified ? '#10b981' : '#f59e0b';

      const marker = L.circleMarker([report.lat, report.lon], {
        radius: 7,
        fillColor: color,
        color: '#ffffff',
        weight: 1.5,
        fillOpacity: 0.9
      });

      marker.bindPopup(`
        <div class="font-sans">
          <div class="flex items-center justify-between mb-1">
            <span class="text-[10px] font-mono text-slate-400">${report.report_id}</span>
            <span class="text-[10px] font-bold px-1 rounded" style="background:${color}33; color:${color}">${report.status}</span>
          </div>
          <div class="text-xs font-semibold text-slate-100">${report.incident_category.replace('_', ' ')}</div>
          <p class="text-[11px] text-slate-300 mt-1">${report.description}</p>
          <div class="text-[10px] text-slate-400 mt-1">Location: ${report.location_description}</div>
        </div>
      `);

      marker.addTo(layer);
    });
  }, [fieldReports, visibleLayers.reports]);

  // Render Critical Highway Lifelines
  useEffect(() => {
    if (!mapInstanceRef.current || !layersRef.current.corridorsLayer) return;
    const layer = layersRef.current.corridorsLayer;
    layer.clearLayers();

    if (!visibleLayers.corridors) return;

    // High-risk NH-10 River Gorge Alignment
    const nh10Coords = [
      [26.8833, 88.4667],
      [27.0500, 88.4800],
      [27.1200, 88.5100],
      [27.1700, 88.5200],
      [27.2341, 88.4988],
      [27.2900, 88.5700],
      [27.3389, 88.6065]
    ];
    L.polyline(nh10Coords, {
      color: '#ef4444',
      weight: 3,
      dashArray: '5, 5',
      opacity: 0.8
    }).bindPopup("<b>NH-10 (Sevoke-Teesta-Gangtok)</b><br><span class='text-xs text-red-400'>CRITICAL HAZARD ZONE</span>").addTo(layer);

    // NH-29 Pagla Pahar Alignment
    const nh29Coords = [
      [25.9060, 93.7270],
      [25.7900, 93.7500],
      [25.7200, 93.8800],
      [25.6800, 94.0200],
      [25.6751, 94.1086]
    ];
    L.polyline(nh29Coords, {
      color: '#f97316',
      weight: 3,
      dashArray: '5, 5',
      opacity: 0.8
    }).bindPopup("<b>NH-29 (Dimapur-Kohima Pagla Pahar)</b><br><span class='text-xs text-orange-400'>HIGH RISK CORRIDOR</span>").addTo(layer);

    // NH-106 Guwahati-Shillong
    const nh106Coords = [
      [26.1445, 91.7362],
      [26.0400, 91.8200],
      [25.9200, 91.8600],
      [25.8200, 91.8800],
      [25.6600, 91.9000],
      [25.5788, 91.8933]
    ];
    L.polyline(nh106Coords, {
      color: '#10b981',
      weight: 2.5,
      opacity: 0.7
    }).bindPopup("<b>NH-106 (Guwahati-Shillong)</b><br><span class='text-xs text-emerald-400'>MONITORED LIFELINE</span>").addTo(layer);

  }, [visibleLayers.corridors]);

  const toggleLayer = (layerName) => {
    setVisibleLayers(prev => ({ ...prev, [layerName]: !prev[layerName] }));
  };

  return (
    <div className="relative w-full h-full bg-graphite-950">
      {/* The GIS Canvas */}
      <div ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Floating Layer Control Panel */}
      <div className="absolute top-4 left-4 z-20 bg-graphite-900/90 backdrop-blur-md p-3 rounded-lg border border-graphite-800 shadow-xl w-60">
        <div className="flex items-center space-x-2 text-xs font-mono font-bold text-slate-200 border-b border-graphite-800 pb-2 mb-2">
          <Layers className="w-4 h-4 text-pralaya-cyan" />
          <span>GEOSPATIAL DATA LAYERS</span>
        </div>

        <div className="space-y-1.5 text-xs">
          <label className="flex items-center justify-between text-slate-300 hover:text-white cursor-pointer py-0.5">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-pralaya-crimson inline-block" />
              <span>ML Landslide Risk Grid</span>
            </span>
            <button onClick={() => toggleLayer('risk')} className="text-slate-400 hover:text-white">
              {visibleLayers.risk ? <Eye className="w-3.5 h-3.5 text-pralaya-cyan" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
            </button>
          </label>

          <label className="flex items-center justify-between text-slate-300 hover:text-white cursor-pointer py-0.5">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-pralaya-purple inline-block" />
              <span>ISRO/NRSC History Catalog</span>
            </span>
            <button onClick={() => toggleLayer('history')} className="text-slate-400 hover:text-white">
              {visibleLayers.history ? <Eye className="w-3.5 h-3.5 text-pralaya-purple" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
            </button>
          </label>

          <label className="flex items-center justify-between text-slate-300 hover:text-white cursor-pointer py-0.5">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block border border-dashed border-red-300" />
              <span>Critical Highway Lifelines</span>
            </span>
            <button onClick={() => toggleLayer('corridors')} className="text-slate-400 hover:text-white">
              {visibleLayers.corridors ? <Eye className="w-3.5 h-3.5 text-pralaya-cyan" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
            </button>
          </label>

          <label className="flex items-center justify-between text-slate-300 hover:text-white cursor-pointer py-0.5">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" />
              <span>Hospitals & Emergency SDRF</span>
            </span>
            <button onClick={() => toggleLayer('infra')} className="text-slate-400 hover:text-white">
              {visibleLayers.infra ? <Eye className="w-3.5 h-3.5 text-pralaya-cyan" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
            </button>
          </label>

          <label className="flex items-center justify-between text-slate-300 hover:text-white cursor-pointer py-0.5">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
              <span>Verified Field Reports</span>
            </span>
            <button onClick={() => toggleLayer('reports')} className="text-slate-400 hover:text-white">
              {visibleLayers.reports ? <Eye className="w-3.5 h-3.5 text-pralaya-emerald" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
            </button>
          </label>
        </div>

        <div className="mt-3 pt-2 border-t border-graphite-800 text-[10px] text-slate-400 font-mono flex items-center justify-between">
          <span>COORDINATE CRS</span>
          <span className="text-pralaya-cyan">WGS84 (EPSG:4326)</span>
        </div>
      </div>

      {/* Floating Legend Bar */}
      <div className="absolute bottom-4 left-4 z-20 bg-graphite-900/90 backdrop-blur-md px-3 py-1.5 rounded border border-graphite-800 flex items-center space-x-4 text-xs font-mono">
        <span className="text-slate-400 text-[10px] uppercase font-bold">Risk Index:</span>
        <div className="flex items-center space-x-1">
          <span className="w-2 h-2 rounded-full bg-pralaya-emerald" />
          <span className="text-slate-300 text-[10px]">Low (&lt;30)</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-2 h-2 rounded-full bg-pralaya-amber" />
          <span className="text-slate-300 text-[10px]">Mod (30-60)</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-2 h-2 rounded-full bg-pralaya-orange" />
          <span className="text-slate-300 text-[10px]">High (60-80)</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-2 h-2 rounded-full bg-pralaya-crimson" />
          <span className="text-slate-300 text-[10px]">Critical (&gt;80)</span>
        </div>
      </div>
    </div>
  );
}

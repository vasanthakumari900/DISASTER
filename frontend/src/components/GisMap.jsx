import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import { Layers, Eye, EyeOff, AlertTriangle } from 'lucide-react';

// Escape text before it goes into a Leaflet popup (user field reports are untrusted input).
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Accept numbers or numeric strings; reject NaN and out-of-range values.
function toLatLon(lat, lon) {
  const la = typeof lat === 'number' ? lat : parseFloat(lat);
  const lo = typeof lon === 'number' ? lon : parseFloat(lon);
  if (!Number.isFinite(la) || !Number.isFinite(lo)) return null;
  if (la < -90 || la > 90 || lo < -180 || lo > 180) return null;
  return [la, lo];
}

// OpenStreetMap standard tiles need no API key. The dark dashboard look is
// kept with a CSS filter on the tile pane (see index.css).
const OSM_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors';

export default function GisMap({
  riskNodes = [],
  historicalEvents = [],
  infrastructure = [],
  fieldReports = [],
  selectedNodeId,
  onSelectNode,
  selectedState = 'all',
  apiError = null,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layersRef = useRef({
    riskLayer: null,
    historyLayer: null,
    infraLayer: null,
    reportsLayer: null,
    corridorsLayer: null,
  });

  const [mapReady, setMapReady] = useState(false);
  const [tileWarning, setTileWarning] = useState(false);

  const [visibleLayers, setVisibleLayers] = useState({
    risk: true,
    history: true,
    infra: true,
    reports: true,
    corridors: true,
  });

  // State centers mapping for quick zoom
  const stateCoordinates = {
    all: { center: [25.8, 93.2], zoom: 7 },
    sikkim: { center: [27.45, 88.55], zoom: 9 },
    meghalaya: { center: [25.55, 91.85], zoom: 9 },
    assam: { center: [25.95, 92.8], zoom: 8 },
    arunachal_pradesh: { center: [27.5, 93.8], zoom: 8 },
    nagaland: { center: [25.85, 94.1], zoom: 9 },
    manipur: { center: [24.85, 93.8], zoom: 9 },
    mizoram: { center: [23.4, 92.75], zoom: 9 },
    tripura: { center: [23.85, 91.5], zoom: 9 },
  };

  // Initialize the map exactly once per mount.
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return undefined;

    const map = L.map(container, {
      center: [25.8, 93.2],
      zoom: 7,
      zoomControl: false,
      attributionControl: false,
    });

    let tileErrors = 0;
    const tiles = L.tileLayer(OSM_TILES, {
      maxZoom: 19,
      crossOrigin: true,
      attribution: OSM_ATTRIBUTION,
    });
    tiles.on('tileerror', () => {
      tileErrors += 1;
      if (tileErrors >= 4) setTileWarning(true);
    });
    tiles.on('tileload', () => {
      if (tileErrors > 0) {
        tileErrors = 0;
        setTileWarning(false);
      }
    });
    tiles.addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control
      .attribution({ position: 'bottomleft', prefix: 'PRALAYA AI GIS Engine' })
      .addAttribution(OSM_ATTRIBUTION)
      .addTo(map);

    layersRef.current.riskLayer = L.layerGroup().addTo(map);
    layersRef.current.historyLayer = L.layerGroup().addTo(map);
    layersRef.current.infraLayer = L.layerGroup().addTo(map);
    layersRef.current.reportsLayer = L.layerGroup().addTo(map);
    layersRef.current.corridorsLayer = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    setMapReady(true);

    // The map sits in a flex layout: tell Leaflet about size changes.
    map.invalidateSize();
    const resizeObserver = new ResizeObserver(() => map.invalidateSize());
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      layersRef.current = {
        riskLayer: null,
        historyLayer: null,
        infraLayer: null,
        reportsLayer: null,
        corridorsLayer: null,
      };
      setMapReady(false);
    };
  }, []);

  // Update zoom when selectedState changes
  useEffect(() => {
    if (!mapReady || !mapInstanceRef.current) return;
    const target = stateCoordinates[selectedState] || stateCoordinates.all;
    mapInstanceRef.current.flyTo(target.center, target.zoom, { duration: 1.2 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedState, mapReady]);

  // Render Risk Nodes
  useEffect(() => {
    if (!mapReady || !layersRef.current.riskLayer) return;
    const layer = layersRef.current.riskLayer;
    layer.clearLayers();
    if (!visibleLayers.risk) return;

    riskNodes.forEach((node) => {
      const coords = node?.coordinates
        ? toLatLon(node.coordinates.lat, node.coordinates.lon)
        : toLatLon(node?.lat, node?.lon);
      if (!coords) return;

      let color = '#10b981'; // LOW
      if (node.risk_category === 'CRITICAL') color = '#ef4444';
      else if (node.risk_category === 'HIGH') color = '#f97316';
      else if (node.risk_category === 'MODERATE') color = '#f59e0b';

      const isSelected = selectedNodeId === node.node_id;
      const circle = L.circleMarker(coords, {
        radius: isSelected ? 14 : 9,
        fillColor: color,
        color: isSelected ? '#ffffff' : color,
        weight: isSelected ? 3 : 1.5,
        opacity: 0.9,
        fillOpacity: 0.85,
      });

      circle.bindPopup(`
        <div class="font-sans">
          <div class="flex items-center justify-between gap-2 border-b border-graphite-700 pb-1 mb-1">
            <span class="font-mono text-[11px] text-pralaya-cyan font-bold">${escapeHtml(node.node_id)}</span>
            <span class="text-[10px] font-bold px-1.5 py-0.5 rounded" style="background:${color}33; color:${color}; border: 1px solid ${color}66">${escapeHtml(node.risk_category)}</span>
          </div>
          <p class="text-xs font-semibold text-slate-100 mb-1">${escapeHtml(node.location_name)}</p>
          <div class="text-[11px] text-slate-300 space-y-0.5">
            <div>Risk Index: <span class="font-mono font-bold text-slate-100">${escapeHtml(node.overall_risk_score)} / 100</span></div>
            <div>Slope: <span class="font-mono">${escapeHtml(node.features_used?.slope_degrees ?? '—')}°</span></div>
            <div>72h Rain: <span class="font-mono">${escapeHtml(node.rain_trigger?.rainfall_72h_mm ?? '0')} mm</span></div>
          </div>
          <div class="mt-2 pt-1 border-t border-graphite-700/60 text-[10px] text-pralaya-cyan font-mono">
            Click node for Risk Factor Details →
          </div>
        </div>
      `);

      circle.on('click', () => onSelectNode && onSelectNode(node.node_id));
      circle.addTo(layer);
    });
  }, [riskNodes, visibleLayers.risk, selectedNodeId, onSelectNode, mapReady]);

  // Render Historical Landslides
  useEffect(() => {
    if (!mapReady || !layersRef.current.historyLayer) return;
    const layer = layersRef.current.historyLayer;
    layer.clearLayers();
    if (!visibleLayers.history) return;

    historicalEvents.forEach((ev) => {
      const coords = toLatLon(ev?.lat, ev?.lon);
      if (!coords) return;

      const marker = L.circleMarker(coords, {
        radius: 6,
        fillColor: '#a855f7',
        color: '#d8b4fe',
        weight: 1,
        opacity: 0.8,
        fillOpacity: 0.75,
      });

      marker.bindPopup(`
        <div class="font-sans">
          <div class="text-[10px] font-mono text-pralaya-purple uppercase font-bold">ISRO/NRSC Historical Record</div>
          <div class="text-xs font-semibold text-slate-100 mt-0.5">${escapeHtml(ev.event_name)}</div>
          <div class="text-[11px] text-slate-300 mt-1">Date: <span class="font-mono text-slate-100">${escapeHtml(ev.event_date)}</span></div>
          <div class="text-[11px] text-slate-300">Fatalities: <span class="font-mono text-pralaya-crimson">${escapeHtml(ev.fatalities)}</span></div>
          <div class="text-[10px] text-slate-400 mt-1">Source: ${escapeHtml(ev.source)}</div>
        </div>
      `);

      marker.addTo(layer);
    });
  }, [historicalEvents, visibleLayers.history, mapReady]);

  // Render Infrastructure (Hospitals & Emergency Rescue)
  useEffect(() => {
    if (!mapReady || !layersRef.current.infraLayer) return;
    const layer = layersRef.current.infraLayer;
    layer.clearLayers();
    if (!visibleLayers.infra) return;

    infrastructure.forEach((item) => {
      const coords = toLatLon(item?.lat, item?.lon);
      if (!coords) return;

      const isHospital = item.asset_type === 'HOSPITAL';
      const color = isHospital ? '#06b6d4' : '#3b82f6';

      const marker = L.circleMarker(coords, {
        radius: 5,
        fillColor: color,
        color: '#ffffff',
        weight: 1,
        fillOpacity: 0.8,
      });

      marker.bindPopup(`
        <div class="font-sans">
          <span class="text-[10px] font-mono uppercase px-1 py-0.5 rounded bg-cyan-950 text-pralaya-cyan border border-cyan-800">
            ${isHospital ? 'Healthcare Facility' : 'Emergency Center'}
          </span>
          <div class="text-xs font-semibold text-slate-100 mt-1">${escapeHtml(item.name)}</div>
          <div class="text-[11px] text-slate-300 mt-0.5">Capacity: <span class="font-mono">${escapeHtml(item.capacity || 'Operational')}</span></div>
          <div class="text-[10px] text-slate-400 mt-1">Corridor: ${escapeHtml(item.highway_code || 'State Highway')}</div>
        </div>
      `);

      marker.addTo(layer);
    });
  }, [infrastructure, visibleLayers.infra, mapReady]);

  // Render Verified Field Reports
  useEffect(() => {
    if (!mapReady || !layersRef.current.reportsLayer) return;
    const layer = layersRef.current.reportsLayer;
    layer.clearLayers();
    if (!visibleLayers.reports) return;

    fieldReports.forEach((report) => {
      const coords = toLatLon(report?.lat, report?.lon);
      if (!coords) return;

      const isVerified = report.status === 'VERIFIED';
      const color = isVerified ? '#10b981' : '#f59e0b';

      const marker = L.circleMarker(coords, {
        radius: 7,
        fillColor: color,
        color: '#ffffff',
        weight: 1.5,
        fillOpacity: 0.9,
      });

      marker.bindPopup(`
        <div class="font-sans">
          <div class="flex items-center justify-between mb-1">
            <span class="text-[10px] font-mono text-slate-400">${escapeHtml(report.report_id)}</span>
            <span class="text-[10px] font-bold px-1 rounded" style="background:${color}33; color:${color}">${escapeHtml(report.status)}</span>
          </div>
          <div class="text-xs font-semibold text-slate-100">${escapeHtml(String(report.incident_category || '').replace(/_/g, ' '))}</div>
          <p class="text-[11px] text-slate-300 mt-1">${escapeHtml(report.description)}</p>
          <div class="text-[10px] text-slate-400 mt-1">Location: ${escapeHtml(report.location_description)}</div>
        </div>
      `);

      marker.addTo(layer);
    });
  }, [fieldReports, visibleLayers.reports, mapReady]);

  // Render Critical Highway Lifelines
  useEffect(() => {
    if (!mapReady || !layersRef.current.corridorsLayer) return;
    const layer = layersRef.current.corridorsLayer;
    layer.clearLayers();
    if (!visibleLayers.corridors) return;

    const nh10Coords = [
      [26.8833, 88.4667],
      [27.05, 88.48],
      [27.12, 88.51],
      [27.17, 88.52],
      [27.2341, 88.4988],
      [27.29, 88.57],
      [27.3389, 88.6065],
    ];
    L.polyline(nh10Coords, {
      color: '#ef4444',
      weight: 3,
      dashArray: '5, 5',
      opacity: 0.8,
    })
      .bindPopup("<b>NH-10 (Sevoke-Teesta-Gangtok)</b><br><span class='text-xs text-red-400'>CRITICAL HAZARD ZONE</span>")
      .addTo(layer);

    const nh29Coords = [
      [25.906, 93.727],
      [25.79, 93.75],
      [25.72, 93.88],
      [25.68, 94.02],
      [25.6751, 94.1086],
    ];
    L.polyline(nh29Coords, {
      color: '#f97316',
      weight: 3,
      dashArray: '5, 5',
      opacity: 0.8,
    })
      .bindPopup("<b>NH-29 (Dimapur-Kohima Pagla Pahar)</b><br><span class='text-xs text-orange-400'>HIGH RISK CORRIDOR</span>")
      .addTo(layer);

    const nh106Coords = [
      [26.1445, 91.7362],
      [26.04, 91.82],
      [25.92, 91.86],
      [25.82, 91.88],
      [25.66, 91.9],
      [25.5788, 91.8933],
    ];
    L.polyline(nh106Coords, {
      color: '#10b981',
      weight: 2.5,
      opacity: 0.7,
    })
      .bindPopup("<b>NH-106 (Guwahati-Shillong)</b><br><span class='text-xs text-emerald-400'>MONITORED LIFELINE</span>")
      .addTo(layer);
  }, [visibleLayers.corridors, mapReady]);

  const toggleLayer = useCallback((layerName) => {
    setVisibleLayers((prev) => ({ ...prev, [layerName]: !prev[layerName] }));
  }, []);

  const layerRows = [
    { key: 'risk', label: 'Landslide Risk Assessment Grid', color: 'bg-pralaya-crimson', activeColor: 'text-pralaya-cyan' },
    { key: 'history', label: 'ISRO/NRSC History Catalog', color: 'bg-pralaya-purple', activeColor: 'text-pralaya-purple' },
    { key: 'corridors', label: 'Critical Highway Lifelines', color: 'bg-red-400', activeColor: 'text-pralaya-cyan' },
    { key: 'infra', label: 'Hospitals & Emergency SDRF', color: 'bg-cyan-400', activeColor: 'text-pralaya-cyan' },
    { key: 'reports', label: 'Verified Field Reports', color: 'bg-emerald-400', activeColor: 'text-pralaya-emerald' },
  ];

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
          {layerRows.map((row) => (
            <div
              key={row.key}
              role="button"
              tabIndex={0}
              onClick={() => toggleLayer(row.key)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleLayer(row.key);
                }
              }}
              className="flex items-center justify-between text-slate-300 hover:text-white cursor-pointer py-0.5"
              title={`Toggle ${row.label}`}
            >
              <span className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full inline-block ${row.color} ${
                    row.key === 'corridors' ? 'border border-dashed border-red-300' : ''
                  }`}
                />
                <span>{row.label}</span>
              </span>
              <span className="text-slate-400">
                {visibleLayers[row.key] ? (
                  <Eye className={`w-3.5 h-3.5 ${row.activeColor}`} />
                ) : (
                  <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                )}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-3 pt-2 border-t border-graphite-800 text-[10px] text-slate-400 font-mono flex items-center justify-between">
          <span>COORDINATE CRS</span>
          <span className="text-pralaya-cyan">WGS84 (EPSG:4326)</span>
        </div>
      </div>

      {/* Backend / tile warnings */}
      {apiError && (
        <div className="absolute top-4 right-4 z-20 max-w-sm bg-red-950/90 backdrop-blur-md border border-red-700 rounded-lg px-3 py-2 text-[11px] text-red-200 font-mono flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold uppercase">Backend unreachable</div>
            <div className="text-red-300/90 mt-0.5 break-words">{apiError}</div>
          </div>
        </div>
      )}

      {tileWarning && (
        <div className="absolute top-4 right-4 z-20 max-w-xs bg-amber-950/90 backdrop-blur-md border border-amber-700 rounded-lg px-3 py-2 text-[11px] text-amber-200 font-mono">
          Basemap tiles could not load. Check your network connection.
        </div>
      )}

      {/* Floating Legend Bar */}
      <div className="absolute bottom-4 left-4 z-20 max-w-[calc(100%-2rem)] bg-graphite-900/90 backdrop-blur-md px-3 py-1.5 rounded border border-graphite-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono">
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

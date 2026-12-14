import React from 'react';
import {
  ShieldAlert,
  Activity,
  Database,
  Sliders,
  History,
  Navigation,
  FileCheck2,
  Volume2,
  VolumeX,
  Radio,
  MapPin
} from 'lucide-react';

export default function Header({
  activeTab,
  setActiveTab,
  selectedState,
  setSelectedState,
  states,
  alarmMuted,
  setAlarmMuted,
  lastSyncTime,
  activeAlertCount,
  apiOnline = null
}) {
  return (
    <header className="h-16 bg-graphite-900 border-b border-graphite-800 px-4 flex items-center justify-between select-none z-30 relative shadow-md">
      {/* Left: Brand & Insignia */}
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-lg bg-cyan-950/60 border border-pralaya-cyan/40 flex items-center justify-center text-pralaya-cyan shadow-sm shadow-pralaya-cyan/20">
          <ShieldAlert className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-bold tracking-wider text-slate-100 flex items-center font-mono">
              PRALAYA <span className="text-pralaya-cyan ml-1.5 font-sans font-semibold text-xs px-1.5 py-0.5 rounded bg-cyan-950 border border-pralaya-cyan/30">AI v2.6</span>
            </h1>
            <span
              className={`text-[10px] uppercase font-mono px-2 py-0.5 border rounded flex items-center gap-1 ${
                apiOnline === true
                  ? 'bg-emerald-950/80 text-pralaya-emerald border-pralaya-emerald/40'
                  : apiOnline === false
                  ? 'bg-red-950/80 text-pralaya-crimson border-pralaya-crimson/40'
                  : 'bg-graphite-800 text-slate-300 border-graphite-700'
              }`}
              title={
                apiOnline === true
                  ? `Last successful API update: ${lastSyncTime || 'just now'}`
                  : apiOnline === false
                  ? 'The backend API did not answer. Live values are not available.'
                  : 'Checking the backend API'
              }
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  apiOnline === true
                    ? 'bg-pralaya-emerald animate-ping'
                    : apiOnline === false
                    ? 'bg-pralaya-crimson'
                    : 'bg-slate-400'
                }`}
              />
              {apiOnline === true ? 'Live Feed' : apiOnline === false ? 'API Offline' : 'Connecting'}
            </span>
            <span className="hidden sm:inline text-[10px] uppercase font-mono px-2 py-0.5 bg-graphite-800 text-slate-300 border border-graphite-700 rounded">
              SIH26001 • MDoNER
            </span>
          </div>
          <p className="hidden md:block text-xs text-slate-400 truncate max-w-[380px]">
            Landslide Disaster Early Warning & Geospatial Intelligence • NER India
          </p>
        </div>
      </div>

      {/* Compact mode selector for small screens */}
      <div className="lg:hidden flex items-center">
        <select
          value={activeTab}
          onChange={(e) => setActiveTab(e.target.value)}
          aria-label="Dashboard module"
          className="bg-graphite-950 border border-graphite-800 rounded px-2 py-1.5 text-xs text-slate-200 font-medium focus:outline-none"
        >
          <option value="map">Operations Command</option>
          <option value="scenario">What-If Simulator</option>
          <option value="replay">Historical Replay</option>
          <option value="routes">Safe Route Planner</option>
          <option value="reports">Field Intel</option>
          <option value="sources">Data Transparency</option>
        </select>
      </div>

      {/* Center: Primary Mode Selectors */}
      <div className="hidden lg:flex items-center space-x-1 bg-graphite-950 p-1 rounded-lg border border-graphite-800">
        <button
          onClick={() => setActiveTab('map')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
            activeTab === 'map'
              ? 'bg-pralaya-cyan/15 text-pralaya-cyan border border-pralaya-cyan/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-graphite-850'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Operations Command</span>
        </button>

        <button
          onClick={() => setActiveTab('scenario')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
            activeTab === 'scenario'
              ? 'bg-pralaya-amber/15 text-pralaya-amber border border-pralaya-amber/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-graphite-850'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>What-If Simulator</span>
        </button>

        <button
          onClick={() => setActiveTab('replay')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
            activeTab === 'replay'
              ? 'bg-pralaya-purple/15 text-pralaya-purple border border-pralaya-purple/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-graphite-850'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Historical Replay</span>
        </button>

        <button
          onClick={() => setActiveTab('routes')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
            activeTab === 'routes'
              ? 'bg-pralaya-emerald/15 text-pralaya-emerald border border-pralaya-emerald/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-graphite-850'
          }`}
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Safe Route Planner</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
            activeTab === 'reports'
              ? 'bg-blue-500/15 text-blue-400 border border-blue-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-graphite-850'
          }`}
        >
          <FileCheck2 className="w-3.5 h-3.5" />
          <span>Field Intel</span>
        </button>

        <button
          onClick={() => setActiveTab('sources')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
            activeTab === 'sources'
              ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-graphite-850'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>Data Transparency</span>
        </button>
      </div>

      {/* Right: State Selector & System Health */}
      <div className="flex items-center space-x-3">
        {/* State Filter */}
        <div className="flex items-center space-x-1.5 bg-graphite-950 border border-graphite-800 rounded px-2.5 py-1">
          <MapPin className="w-3.5 h-3.5 text-pralaya-cyan" />
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="bg-transparent text-xs text-slate-200 font-medium focus:outline-none cursor-pointer"
          >
            <option value="all" className="bg-graphite-900 text-slate-200">All NER States (8)</option>
            <option value="sikkim" className="bg-graphite-900 text-slate-200">Sikkim</option>
            <option value="meghalaya" className="bg-graphite-900 text-slate-200">Meghalaya</option>
            <option value="assam" className="bg-graphite-900 text-slate-200">Assam</option>
            <option value="arunachal_pradesh" className="bg-graphite-900 text-slate-200">Arunachal Pradesh</option>
            <option value="nagaland" className="bg-graphite-900 text-slate-200">Nagaland</option>
            <option value="manipur" className="bg-graphite-900 text-slate-200">Manipur</option>
            <option value="mizoram" className="bg-graphite-900 text-slate-200">Mizoram</option>
            <option value="tripura" className="bg-graphite-900 text-slate-200">Tripura</option>
          </select>
        </div>

        {/* Last successful update */}
        <span className="hidden 2xl:inline text-[10px] font-mono text-slate-500" title="Last successful API update">
          SYNC {lastSyncTime || '—'}
        </span>

        {/* Audio Alert Toggle */}
        <button
          onClick={() => setAlarmMuted(!alarmMuted)}
          title={alarmMuted ? "Unmute Audio Alarms" : "Mute Audio Alarms"}
          className={`p-1.5 rounded border transition-colors ${
            alarmMuted
              ? 'bg-graphite-800 text-slate-500 border-graphite-700'
              : 'bg-pralaya-crimson/15 text-pralaya-crimson border-pralaya-crimson/40 animate-pulse'
          }`}
        >
          {alarmMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        {/* Active Alert Badge */}
        {activeAlertCount > 0 && (
          <div className="flex items-center space-x-1.5 px-2 py-1 rounded bg-red-950/70 border border-pralaya-crimson/40 text-pralaya-crimson text-xs font-mono font-bold">
            <span className="w-2 h-2 rounded-full bg-pralaya-crimson animate-ping" />
            <span>{activeAlertCount} ALERTS</span>
          </div>
        )}
      </div>
    </header>
  );
}

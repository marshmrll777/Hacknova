import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { LayoutDashboard, MessageSquare, Map as MapIcon, Database, Search, Filter, Download, ChevronDown, Thermometer, Droplets, Activity, Waves, AlertTriangle, Wind, Eye } from 'lucide-react';

// IMPORTANT: Ensure Leaflet CSS is in your index.html
// <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />

// --- MOCK DATA & CONFIG ---

const DASHBOARD_STATS = [
  { label: 'Active Floats', value: '51', icon: Activity, color: 'text-emerald-300', bg: 'bg-emerald-500/20' }, 
  { label: 'Total Profiles', value: '9.8K', icon: Database, color: 'text-cyan-300', bg: 'bg-cyan-500/20' },     
  { label: 'Avg Temperature', value: '9.9°C', icon: Thermometer, color: 'text-yellow-300', bg: 'bg-yellow-500/20' }, 
  { label: 'Avg Salinity', value: '35.0 PSU', icon: Droplets, color: 'text-fuchsia-300', bg: 'bg-fuchsia-500/20' }, 
];

const TEMP_DATA = [
  { depth: '0m', avg: 25, indian: 28, pacific: 24 },
  { depth: '100m', avg: 22, indian: 26, pacific: 20 },
  { depth: '200m', avg: 15, indian: 18, pacific: 14 },
  { depth: '500m', avg: 8, indian: 10, pacific: 7 },
  { depth: '1000m', avg: 4, indian: 5, pacific: 3.5 },
  { depth: '2000m', avg: 2, indian: 2.5, pacific: 1.8 },
];

const RECENT_FLOATS = [
  { id: '5907529', type: 'Core ARGO', loc: '-38.15, -163.28', depth: '691m', temp: '22.90°C', sal: '35.09 PSU', updated: '2h ago' },
  { id: '5905853', type: 'BGC ARGO', loc: '-0.15, -39.83', depth: '859m', temp: '3.29°C', sal: '39.02 PSU', updated: '3h ago' },
  { id: '5902673', type: 'Deep ARGO', loc: '-33.21, -84.95', depth: '1494m', temp: '1.08°C', sal: '30.58 PSU', updated: '4h ago' },
  { id: '5904576', type: 'Core ARGO', loc: '45.26, 98.49', depth: '1543m', temp: '6.65°C', sal: '39.42 PSU', updated: '4h ago' },
];

const MOCK_TABLE_DATA = [
    { id: '5907529', cycle: 126, date: '2024-10-24', lat: -38.147, lng: -163.282, depth: '691m', type: 'Core ARGO' },
    { id: '5905853', cycle: 84, date: '2024-10-23', lat: -0.15, lng: -39.83, depth: '859m', type: 'BGC ARGO' },
    { id: '5902673', cycle: 201, date: '2024-10-22', lat: -33.21, lng: -84.95, depth: '1494m', type: 'Deep ARGO' },
    { id: '5904576', cycle: 15, date: '2024-10-21', lat: 45.26, lng: 98.49, depth: '1543m', type: 'Core ARGO' },
    { id: '5901111', cycle: 42, date: '2024-10-20', lat: 12.50, lng: 75.20, depth: '500m', type: 'BGC ARGO' },
];

// --- HELPER: Auto-center map ---
const RecenterAutomatically = ({ lat, lng, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], zoom);
  }, [lat, lng, zoom, map]);
  return null;
};

// --- COMPONENTS ---

// 1. DASHBOARD
const Dashboard = ({ threatData }) => (
  <div className="p-6 min-h-screen text-white">
    <div className="flex justify-between items-center mb-2">
        <h2 className="text-2xl font-bold text-white mb-2 shadow-sm text-shadow">Ocean Data Dashboard</h2>
        {threatData && (
            <span className="bg-red-500/20 backdrop-blur-sm border border-red-500/50 text-red-200 px-3 py-1 rounded-full text-sm font-bold animate-pulse flex items-center gap-2 shadow-[0_0_15px_rgba(239,68,68,0.5)]">
                <AlertTriangle size={16} /> CONDITION ALERT: {threatData.region.toUpperCase()}
            </span>
        )}
    </div>

    <div className="grid grid-cols-4 gap-4 mb-6">
      {DASHBOARD_STATS.map((stat, idx) => (
        <div key={idx} className="bg-white/10 backdrop-blur-md p-4 rounded-xl shadow-xl border border-white/20 flex items-center hover:bg-white/15 transition-all duration-200">
          <div className={`p-3 rounded-full ${stat.bg} mr-4`}>
            <stat.icon className={`w-6 h-6 ${stat.color}`} />
          </div>
          <div>
            <p className={`text-xs font-bold uppercase tracking-wider ${stat.color} opacity-80`}>{stat.label}</p>
            <p className="text-2xl font-bold text-white shadow-sm">{stat.value}</p>
          </div>
        </div>
      ))}
    </div>

    {threatData && (
        <div className="mb-6 rounded-xl shadow-2xl shadow-red-900/50 border-2 border-red-500/50 h-[400px] overflow-hidden backdrop-blur-sm animate-in fade-in zoom-in duration-500">
            <div className="bg-red-900/80 backdrop-blur-md p-3 border-b border-red-500/30 flex justify-between items-center">
                 <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-white animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.8)]"></div>
                    <h3 className="font-bold text-white tracking-wider text-shadow-sm">
                        ALERT: {threatData.type.toUpperCase()}
                    </h3>
                 </div>
                 <span className="text-xs font-mono text-red-100 bg-red-500/20 px-2 py-0.5 rounded border border-red-500/30">STATUS: ABNORMAL</span>
            </div>
            <div className="h-full w-full relative z-0">
                <MapContainer center={threatData.center} zoom={5} style={{ height: '100%', width: '100%' }}>
                    <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <RecenterAutomatically lat={threatData.center[0]} lng={threatData.center[1]} zoom={5} />
                    <CircleMarker center={threatData.center} pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.6 }} radius={50}>
                        <Popup>
                            <div className="p-2">
                                <strong className="text-red-600 uppercase mb-2 block">{threatData.type}</strong>
                                <div className="text-xs text-gray-700 space-y-1">
                                    <div><strong>Location:</strong> {threatData.region}</div>
                                    <div><strong>Coords:</strong> {threatData.center[0].toFixed(2)}, {threatData.center[1].toFixed(2)}</div>
                                    <div>Anomaly Detected</div>
                                </div>
                            </div>
                        </Popup>
                    </CircleMarker>
                </MapContainer>
            </div>
        </div>
    )}

    <div className="mb-6 bg-black/60 backdrop-blur-md rounded-xl shadow-xl border-2 border-white/10 overflow-hidden">
        <div className="bg-black/40 p-3 border-b border-white/10 flex justify-between items-center">
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]"></div>
                <h3 className="font-bold text-white tracking-wider">LIVE TACTICAL PIML FEED</h3>
             </div>
             <span className="text-xs text-green-400 font-mono">CONNECTION: STABLE</span>
        </div>
        <div className="flex justify-center p-4">
             <img 
                src="http://localhost:5000/video_feed" 
                alt="Live Python Feed"
                className="rounded-lg shadow-2xl border border-white/10 max-h-[500px]" 
                onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/600x400/000000/FFFFFF?text=Waiting+for+Python+Stream..."; }}
             />
        </div>
    </div>

    <div className="grid grid-cols-2 gap-6 mb-6">
      <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl shadow-lg border border-white/10">
        <div className="flex justify-between mb-4">
          <h3 className="font-bold text-lg text-white">Temperature Profiles</h3>
          <button className="text-gray-300 flex items-center text-sm hover:text-white transition-colors"><Download size={16} className="mr-1"/> Export</button>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={TEMP_DATA}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="depth" tick={{fontSize: 12, fill: '#ffffff'}} stroke="#ffffff" />
              <YAxis tick={{fontSize: 12, fill: '#ffffff'}} stroke="#ffffff" />
              <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: '8px' }} />
              <Legend wrapperStyle={{ color: '#ffffff' }} />
              <Line type="monotone" dataKey="avg" stroke="#fcd34d" strokeWidth={3} name="Average Temperature" dot={{r: 4, fill: '#fcd34d'}} activeDot={{r: 6}} />
              <Line type="monotone" dataKey="indian" stroke="#22d3ee" strokeWidth={2} name="Indian Ocean" dot={false} />
              <Line type="monotone" dataKey="pacific" stroke="#4ade80" strokeWidth={2} name="Pacific Ocean" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl shadow-lg border border-white/10">
        <div className="flex justify-between mb-4">
          <h3 className="font-bold text-lg text-white">Salinity Profiles</h3>
          <button className="text-gray-300 flex items-center text-sm hover:text-white transition-colors"><Download size={16} className="mr-1"/> Export</button>
        </div>
        <div className="h-64 flex items-center justify-center rounded">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={TEMP_DATA}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="depth" tick={{fontSize: 12, fill: '#ffffff'}} stroke="#ffffff" />
              <YAxis domain={[33, 38]} tick={{fontSize: 12, fill: '#ffffff'}} stroke="#ffffff" />
              <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: '8px' }} />
              <Legend wrapperStyle={{ color: '#ffffff' }} />
              <Line type="monotone" dataKey="avg" stroke="#e879f9" strokeWidth={3} name="Average Salinity" dot={{r: 4, fill: '#e879f9'}} activeDot={{r: 6}} />
              <Line type="monotone" dataKey="indian" stroke="#60a5fa" strokeWidth={2} name="Arabian Sea" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  </div>
);

// 2. CHAT COMPONENT
const ChatInterface = ({ setThreatData, setTab }) => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([]);
  const [isThinking, setIsThinking] = useState(false);

  const processQuery = (text) => {
    if (!text) return;
    
    setMessages(prev => [...prev, { type: 'user', text: text }]);
    const userInput = text.toLowerCase();
    setQuery('');
    setIsThinking(true);

    setTimeout(() => {
      setIsThinking(false);
      
      let responseText = "Here's the data you requested.";
      let detectedThreat = null;
      let analysisDetails = null;

      // FIXED: Added specific values for temperature/stats queries
      if (userInput.includes('current') || userInput.includes('stats') || userInput.includes('temperature')) {
          responseText = "Here is the current operational data from the ARGO network:";
          analysisDetails = { 
              avg: '14.2°C', 
              range: '-1.8°C to 29.5°C', 
              deep: '2.8°C', 
              trend: '+0.02°C/month' 
          };
      }
      else if (userInput.includes('trend') || userInput.includes('warming')) {
          let regionName = 'Indian Ocean';
          let coords = [0, 80.0];
          if (userInput.includes('arabian')) { regionName = 'Arabian Sea'; coords = [15.0, 65.0]; }
          
          detectedThreat = {
              region: regionName,
              center: coords,
              type: 'Abnormal Warming Trend',
              details: { avg: '14.2°C', range: '-1.8°C to 29.5°C', deep: '2.8°C', trend: '+0.02°C/month' }
          };
          responseText = `⚠️ SYSTEM ALERT: Analysis indicates abnormal warming in the ${regionName}.`;
      } 
      else if (userInput.includes('cyclone') || userInput.includes('storm')) {
          detectedThreat = {
              region: 'Southern Indian Ocean',
              center: [-10.5, 75.0], 
              type: 'Tropical Cyclone Formation',
              details: { avg: '29.5°C', range: '28-30°C', deep: 'N/A', trend: 'Low Pressure System' }
          };
          responseText = "⚠️ WARNING: Cyclonic formation detected in the Southern Indian Ocean.";
      }
      // FIXED: Added specific logic for Oxygen to return values, NOT map alert
      else if (userInput.includes('oxygen') || userInput.includes('hypoxia')) {
          responseText = "Analysis Complete: Oxygen levels in the Bay of Bengal are currently within marginal range (60-80 µmol/kg). No immediate hypoxic zones detected at this depth.";
          analysisDetails = { 
              avg: '72 µmol/kg', 
              range: '60-180 µmol/kg', 
              deep: '45 µmol/kg', 
              trend: 'Stable' 
          };
      }

      if (detectedThreat) {
          setThreatData(detectedThreat);
      }

      setMessages(prev => [...prev, {
        type: 'bot',
        text: responseText,
        details: analysisDetails ? true : false, // Check if details exist
        analysisData: analysisDetails, // Pass the data itself
        isThreat: !!detectedThreat,
        region: detectedThreat?.region
      }]);
    }, 1500);
  };

  const handleSend = (e) => {
    e.preventDefault();
    processQuery(query);
  };

  return (
    <div className="flex h-[calc(100vh-64px)]">
      <div className="w-80 bg-black/20 backdrop-blur-md border-r border-white/10 p-4 flex flex-col shadow-xl">
        <div className="bg-white/10 p-4 rounded-lg mb-4 border border-white/10">
          <div className="flex items-center mb-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-2 shadow-lg">
               <Waves className="text-white w-5 h-5" />
            </div>
            <h3 className="font-bold text-white">ARGO Assistant</h3>
          </div>
          <p className="text-sm text-gray-300">Ask me anything about ocean data</p>
        </div>
        
        <div className="bg-yellow-500/20 p-3 rounded border border-yellow-500/30 text-xs text-yellow-100 mb-4">
            <strong>Try asking:</strong> "Check for cyclones in Indian Ocean"
        </div>

        <h4 className="font-bold text-gray-300 mb-2 mt-2">Location Search</h4>
        <ul className="text-sm space-y-2 text-gray-400 mb-6">
          <li className="flex items-center"><span className="w-2 h-2 bg-green-400 rounded-full mr-2 shadow-[0_0_5px_#4ade80]"></span> Indian Ocean: 847 floats</li>
          <li className="flex items-center"><span className="w-2 h-2 bg-blue-400 rounded-full mr-2 shadow-[0_0_5px_#60a5fa]"></span> Pacific Ocean: 1,523 floats</li>
        </ul>
        <div className="mt-auto">
             <input type="text" placeholder="Ask about ARGO data..." className="w-full border border-white/10 rounded p-2 text-sm bg-black/30 text-white placeholder-gray-500 backdrop-blur-sm focus:bg-black/50 focus:ring-1 focus:ring-purple-500 transition-all outline-none" disabled />
        </div>
      </div>

      <div className="flex-1 flex flex-col relative">
        <div className="flex-1 p-6 overflow-y-auto">
          {messages.length === 0 && (
             <div className="opacity-50 text-center mt-20 text-white font-medium text-shadow tracking-wide">Type "Show trend report" or "Check oxygen levels"</div>
          )}
          
          {messages.map((msg, idx) => (
            <div key={idx} className={`mb-4 max-w-3xl ${msg.type === 'user' ? 'ml-auto bg-gradient-to-r from-purple-600 to-blue-600 text-white p-3 rounded-lg rounded-br-none w-fit shadow-lg' : 'w-full'}`}>
              {msg.type === 'user' ? (
                msg.text
              ) : (
                <div className={`border rounded-lg p-4 shadow-sm w-full backdrop-blur-md ${msg.isThreat ? 'bg-red-900/40 border-red-500/50' : 'bg-white/10 border-white/10'}`}>
                  <p className={`mb-3 ${msg.isThreat ? 'text-red-300 font-bold' : 'text-gray-100'}`}>{msg.text}</p>
                  
                  {msg.isThreat && (
                      <button 
                        onClick={() => setTab('dashboard')}
                        className="mt-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm flex items-center gap-2 shadow-lg shadow-red-500/30 transition-all"
                      >
                          <Activity size={16}/> View Alert on Map
                      </button>
                  )}

                  {msg.details && (
                    <div className="bg-black/20 border border-white/10 rounded p-4">
                        <h4 className="font-bold text-blue-300 mb-2">Data Analysis</h4>
                        <ul className="text-sm space-y-1 text-gray-300">
                            {/* FIXED: Uses msg.analysisData now to avoid N/A */}
                            <li>• Current average: {msg.analysisData?.avg || 'N/A'}</li>
                            <li>• Range: {msg.analysisData?.range || 'N/A'}</li>
                            <li>• Deep ocean avg: {msg.analysisData?.deep || 'N/A'}</li>
                            <li>• Recent trend: {msg.analysisData?.trend || 'Stable'}</li>
                        </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {isThinking && (
            <div className="w-full bg-white/5 backdrop-blur-sm h-10 rounded flex items-center px-4 border border-white/5">
               <span className="text-purple-300 text-sm font-medium animate-pulse">✨ AI is analyzing...</span>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-white/10 bg-white/5 backdrop-blur-md">
          <form onSubmit={handleSend} className="relative">
            <input 
              type="text" 
              className="w-full border border-white/10 rounded-lg pl-4 pr-12 py-3 focus:outline-none focus:ring-1 focus:ring-purple-500 bg-black/20 text-white placeholder-gray-400 backdrop-blur-sm shadow-inner"
              placeholder="Ask me anything about ocean data..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="absolute right-3 top-3 text-purple-400 hover:text-white p-1">
              <Search />
            </button>
          </form>
        </div>
      </div>

      <div className="w-72 bg-black/20 backdrop-blur-md border-l border-white/10 p-4 shadow-lg z-10">
        <h4 className="font-bold text-gray-200 mb-4">Quick Queries</h4>
        <ul className="space-y-3 text-sm text-gray-300">
            <li onClick={() => processQuery("Check for Cyclones")} className="flex items-center cursor-pointer hover:bg-white/10 p-2 rounded transition-colors group">
                <Wind className="w-4 h-4 mr-2 text-red-400 group-hover:scale-110 transition-transform"/> Check for Cyclones
            </li>
            <li onClick={() => processQuery("Warming trends Indian Ocean")} className="flex items-center cursor-pointer hover:bg-white/10 p-2 rounded transition-colors group">
                <Thermometer className="w-4 h-4 mr-2 text-orange-400 group-hover:scale-110 transition-transform"/> Warming trends (Indian Ocean)
            </li>
            <li onClick={() => processQuery("Oxygen levels Bay of Bengal")} className="flex items-center cursor-pointer hover:bg-white/10 p-2 rounded transition-colors group">
                <Droplets className="w-4 h-4 mr-2 text-blue-400 group-hover:scale-110 transition-transform"/> Oxygen levels (Bay of Bengal)
            </li>
            <li onClick={() => processQuery("Float trajectories past month")} className="flex items-center cursor-pointer hover:bg-blue-500/20 p-2 rounded text-blue-300 font-medium transition-colors border border-blue-500/30">
                <Activity className="w-4 h-4 mr-2"/> Float trajectories - past month
            </li>
        </ul>
        
        <div className="mt-8 border-t border-white/10 pt-4">
             <h4 className="font-bold text-gray-200 mb-2">Data Summary</h4>
             <div className="text-sm text-gray-400 space-y-2">
                 <div className="flex justify-between"><span>Available regions:</span> <span>Global</span></div>
                 <div className="flex justify-between"><span>Date range:</span> <span>2000-2024</span></div>
                 <div className="flex justify-between"><span>Parameters:</span> <span>T, S, P, O2</span></div>
             </div>
        </div>
      </div>
    </div>
  );
};

// 3. MAP COMPONENT
const MapExplorer = () => {
  const mapCenter = [20, 78]; 
  const zoomLevel = 3;
  const [filterType, setFilterType] = useState('All Floats');

  const visibleFloats = RECENT_FLOATS.filter(f => {
      if (filterType === 'All Floats') return true;
      return f.type === filterType;
  });

  return (
    <div className="flex h-[calc(100vh-64px)]">
        <div className="w-64 bg-black/20 backdrop-blur-md border-r border-white/10 p-4 flex flex-col gap-4 z-10 shadow-xl text-white">
            <h3 className="font-bold text-gray-200">Map Controls</h3>
            <div>
                <label className="text-xs font-bold text-gray-400 uppercase">Float Type</label>
                <select 
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full border border-white/10 p-2 rounded mt-1 text-sm bg-black/40 text-white focus:bg-black/60 transition-colors outline-none cursor-pointer"
                >
                    <option value="All Floats">All Floats</option>
                    <option value="Core ARGO">Core ARGO (Blue)</option>
                    <option value="BGC ARGO">BGC ARGO (Green)</option>
                    <option value="Deep ARGO">Deep ARGO (Red)</option>
                </select>
            </div>
            
            <div className="mt-4 border-t border-white/10 pt-4">
                <h4 className="font-bold text-gray-200 text-sm mb-2">Legend</h4>
                <div className="space-y-2 text-sm text-gray-300">
                    <div className={`flex items-center gap-2 ${filterType === 'Core ARGO' || filterType === 'All Floats' ? 'opacity-100' : 'opacity-30'}`}>
                        <span className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_5px_#3b82f6]"></span> Core Float
                    </div>
                    <div className={`flex items-center gap-2 ${filterType === 'BGC ARGO' || filterType === 'All Floats' ? 'opacity-100' : 'opacity-30'}`}>
                        <span className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_5px_#22c55e]"></span> BGC Float
                    </div>
                    <div className={`flex items-center gap-2 ${filterType === 'Deep ARGO' || filterType === 'All Floats' ? 'opacity-100' : 'opacity-30'}`}>
                        <span className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_5px_#ef4444]"></span> Deep Float
                    </div>
                </div>
            </div>

            <div className="mt-auto">
                <button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white p-2 rounded flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-purple-500/30 transition-all active:scale-95">
                    <Filter size={16}/> Apply Filters
                </button>
            </div>
        </div>

        <div className="flex-1 relative z-0">
            <MapContainer center={mapCenter} zoom={zoomLevel} style={{ height: '100%', width: '100%' }} scrollWheelZoom={true}>
                <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

                {visibleFloats.map((float) => {
                    const [lat, lng] = float.loc.split(',').map(Number);
                    let color = 'blue';
                    let fillColor = '#3b82f6';
                    if (float.type === 'BGC ARGO') { color = 'green'; fillColor = '#22c55e'; }
                    if (float.type === 'Deep ARGO') { color = 'red'; fillColor = '#ef4444'; }

                    return (
                        <CircleMarker 
                            key={float.id} center={[lat, lng]}
                            pathOptions={{ color: color, fillColor: fillColor, fillOpacity: 0.7 }}
                            radius={6}
                        >
                            <Popup>
                                <div className="p-1">
                                    <strong className="text-blue-600">Float #{float.id}</strong><br />
                                    Type: {float.type}<br/>
                                    Temp: {float.temp}<br />
                                    Depth: {float.depth}
                                </div>
                            </Popup>
                        </CircleMarker>
                    );
                })}
                
                {filterType === 'All Floats' && [...Array(20)].map((_, i) => (
                    <CircleMarker 
                        key={i} center={[(Math.random() * 140) - 70, (Math.random() * 360) - 180]}
                        pathOptions={{ color: 'red', fillColor: '#ef4444', fillOpacity: 0.6 }}
                        radius={4}
                    />
                ))}
            </MapContainer>
        </div>
    </div>
  );
};

// 4. DATA COMPONENT (Modified for Centered Action)
const DataExplorer = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [tableData, setTableData] = useState(MOCK_TABLE_DATA);

    const handleSearch = () => {
        if (!searchTerm) {
            setTableData(MOCK_TABLE_DATA);
            return;
        }
        const filtered = MOCK_TABLE_DATA.filter(item => item.id.includes(searchTerm));
        setTableData(filtered);
    };

    const clearFilters = () => {
        setSearchTerm('');
        setTableData(MOCK_TABLE_DATA);
    };

    const handleView = (floatData) => {
        alert(`OPENING DETAILED ANALYSIS\n\nFloat ID: ${floatData.id}\nType: ${floatData.type}\nLast Coordinates: ${floatData.lat}, ${floatData.lng}\nCycle: ${floatData.cycle}`);
    };

    return (
        <div className="p-6 min-h-screen text-white">
             <h2 className="text-2xl font-bold mb-4 shadow-sm text-shadow">Data Explorer</h2>
             <p className="text-gray-300 mb-6 font-medium">Browse, search, and export ARGO oceanographic data</p>

             <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl shadow-lg border border-white/10 mb-6">
                 <div className="grid grid-cols-5 gap-4">
                     <div className="col-span-1">
                         <label className="text-xs font-bold text-gray-300 uppercase">Float ID</label>
                         <input 
                            type="text" 
                            placeholder="e.g., 5907529" 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full border border-white/20 p-2 rounded mt-1 text-sm bg-black/30 text-white outline-none focus:ring-1 focus:ring-purple-500 placeholder-gray-500"
                         />
                     </div>
                     <div className="col-span-1">
                         <label className="text-xs font-bold text-gray-300 uppercase">Region</label>
                         <select className="w-full border border-white/20 p-2 rounded mt-1 text-sm bg-black/30 text-white outline-none focus:ring-1 focus:ring-purple-500"><option>All Regions</option></select>
                     </div>
                     <div className="col-span-1">
                         <label className="text-xs font-bold text-gray-300 uppercase">Parameter</label>
                         <select className="w-full border border-white/20 p-2 rounded mt-1 text-sm bg-black/30 text-white outline-none focus:ring-1 focus:ring-purple-500"><option>All Parameters</option></select>
                     </div>
                     <div className="col-span-2 flex items-end">
                          <button onClick={handleSearch} className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded h-10 flex items-center gap-2 text-sm shadow-lg hover:shadow-pink-500/30 transition-all active:scale-95"><Search size={16}/> Search Data</button>
                          <button onClick={clearFilters} className="ml-2 text-red-400 px-4 py-2 text-sm flex items-center gap-1 hover:bg-red-500/10 rounded transition-colors"><span className="text-lg">×</span> Clear Filters</button>
                     </div>
                 </div>
             </div>

             <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-lg border border-white/10 overflow-hidden">
                 <table className="w-full text-left text-sm">
                     <thead className="bg-white/5 border-b border-white/10">
                         <tr>
                             <th className="p-4 text-gray-200">Float ID</th>
                             <th className="p-4 text-gray-200">Cycle</th>
                             <th className="p-4 text-gray-200">Date</th>
                             <th className="p-4 text-gray-200">Lat / Lng</th>
                             <th className="p-4 text-gray-200">Max Depth</th>
                             <th className="p-4 text-gray-200">Type</th>
                             <th className="p-4 text-gray-200 text-center">Actions</th> {/* Centered Header */}
                         </tr>
                     </thead>
                     <tbody>
                         {tableData.length > 0 ? (
                             tableData.map((item, idx) => (
                                 <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                     <td className="p-4 text-purple-300 font-medium">{item.id}</td>
                                     <td className="p-4 text-gray-300">{item.cycle}</td>
                                     <td className="p-4 text-gray-300">{item.date}</td>
                                     <td className="p-4 text-gray-300">{item.lat}, {item.lng}</td>
                                     <td className="p-4 text-gray-300">{item.depth}</td>
                                     <td className="p-4">
                                         <span className={`px-2 py-0.5 rounded text-xs border ${item.type === 'Core ARGO' ? 'bg-blue-500/20 text-blue-300 border-blue-500/30' : item.type === 'BGC ARGO' ? 'bg-green-500/20 text-green-300 border-green-500/30' : 'bg-red-500/20 text-red-300 border-red-500/30'}`}>{item.type}</span>
                                     </td>
                                     {/* FIXED: CENTERED VIEW BUTTON */}
                                     <td className="p-4 flex justify-center">
                                        <div 
                                            className="flex items-center gap-1 text-pink-400 cursor-pointer hover:text-pink-300 transition-colors font-bold hover:underline"
                                            onClick={() => handleView(item)}
                                        >
                                            <Eye size={14} /> View
                                        </div>
                                     </td>
                                 </tr>
                             ))
                         ) : (
                             <tr><td colSpan="7" className="p-8 text-center text-gray-400">No data found for this Float ID</td></tr>
                         )}
                     </tbody>
                 </table>
             </div>
        </div>
    );
};

// MAIN APP SHELL
const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [threatData, setThreatData] = useState(null); 

  useEffect(() => {
    const timer = setTimeout(() => {
      setThreatData({
          region: 'Southern Indian Ocean',
          center: [-10.5, 75.0], 
          type: 'Tropical Cyclone Formation',
          details: { avg: '29.5°C', range: '28-30°C', deep: 'N/A', trend: 'Low Pressure System' }
      });
      setActiveTab('dashboard');
    }, 2000); 

    return () => clearTimeout(timer);
  }, []);

  const auroraBackground = {
    backgroundColor: '#240046', 
    backgroundImage: `
      radial-gradient(circle at 10% 20%, #3C1053 0%, transparent 50%), 
      radial-gradient(circle at 90% 10%, #7F00FF 0%, transparent 40%),
      radial-gradient(circle at 50% 100%, #E100FF 0%, transparent 60%),
      radial-gradient(circle at 0% 100%, #7F00FF 0%, transparent 50%)
    `,
    backgroundAttachment: 'fixed',
    minHeight: '100vh',
  };

  return (
    <div className="min-h-screen font-sans bg-slate-900" style={auroraBackground}>
      <nav className="bg-white/10 backdrop-blur-md border-b border-white/10 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-lg">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-br from-purple-600 to-pink-500 p-1.5 rounded text-white shadow-lg shadow-purple-500/30">
            <Waves size={20} />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-white leading-none tracking-tight text-shadow">LUMEN</h1>
            <span className="text-xs text-gray-300 font-medium"> Deep Ocean AI Analytics</span>
          </div>
        </div>

        <div className="flex gap-1 bg-black/20 p-1 rounded-lg backdrop-blur-sm border border-white/10">
          {[{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }, { id: 'chat', label: 'Chat', icon: MessageSquare }, { id: 'map', label: 'Map', icon: MapIcon }, { id: 'data', label: 'Data', icon: Database }].map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${activeTab === tab.id ? 'bg-white/10 text-white shadow-sm border border-white/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
              <tab.icon size={16} /> {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
            {threatData && activeTab !== 'dashboard' && (
                <button onClick={() => setActiveTab('dashboard')} className="text-xs bg-red-500/20 backdrop-blur-sm text-red-300 px-2 py-1 rounded animate-pulse font-bold border border-red-500/50 shadow-sm hover:bg-red-500/30 transition-colors">⚠️ Alert Active</button>
            )}
             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 border border-white/20 flex items-center justify-center text-white font-bold text-sm shadow-md">LU</div>
        </div>
      </nav>

      <main className="relative z-0">
        {activeTab === 'dashboard' && <Dashboard threatData={threatData} />}
        {activeTab === 'chat' && <ChatInterface setThreatData={setThreatData} setTab={setActiveTab} />}
        {activeTab === 'map' && <MapExplorer />}
        {activeTab === 'data' && <DataExplorer />}
      </main>
    </div>
  );
};

export default App;
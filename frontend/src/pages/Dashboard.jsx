import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Legend
} from "recharts";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

// Step 2: Import the toast function
import { toast } from "react-toastify";

const socket = io(import.meta.env.VITE_API_URL.replace("/api", ""));
const COLORS = ["#ef4444", "#f97316", "#eab308", "#3b82f6", "#8b5cf6", "#22c55e"];
const TYPE_COLORS = { all: "#06b6d4", accident: "#ef4444", roadblock: "#f97316", congestion: "#eab308", diversion: "#3b82f6", construction: "#8b5cf6", signal_failure: "#22c55e" };

function Dashboard() {
  const { user } = useAuth();
  const [traffic, setTraffic] = useState([]);
  const [searchAddress, setSearchAddress] = useState("");
  const [selectedAddress, setSelectedAddress] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
 
  const [showGraphs, setShowGraphs] = useState(true);
  const [showMetrics, setShowMetrics] = useState(true);
  const [showResolvedTable, setShowResolvedTable] = useState(false);
  const [activeMetricsTab, setActiveMetricsTab] = useState("overview");

  const [metricsTimeframe, setMetricsTimeframe] = useState("all");
  const [chartTimeframe, setChartTimeframe] = useState("month");
  const [lineChartMode, setLineChartMode] = useState("all");

  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({ title: "", description: "", incidentType: "accident", severity: "low", status: "slow" });
  const [formData, setFormData] = useState({ title: "", description: "", incidentType: "accident", severity: "low", status: "slow", location: { lat: 28.6139, lng: 77.2090, address: "New Delhi" } });

  const fetchTraffic = async () => { try { const res = await API.get("/traffic"); setTraffic(res.data.data ?? res.data); } catch (e) { console.log(e); } };

  useEffect(() => {
    fetchTraffic();
    socket.on("newTraffic", (data) => setTraffic((prev) => [data, ...prev]));
    socket.on("trafficUpdated", (upd) => setTraffic((prev) => prev.map((item) => (item._id === upd._id ? upd : item))));
    socket.on("trafficDeleted", (delId) => setTraffic((prev) => prev.filter((item) => item._id !== delId)));
    return () => { socket.off("newTraffic"); socket.off("trafficUpdated"); socket.off("trafficDeleted"); };
  }, []);

  const fetchSuggestions = async (value) => {
    setSearchAddress(value);
    if (value.length < 3) { setSuggestions([]); return; }
    try { const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${value}, India&addressdetails=1&limit=5`); const data = await res.json(); setSuggestions(data); } catch (e) { console.log(e); }
  };

  const handleSelectSuggestion = (place) => {
    setSelectedAddress(place.display_name); setSearchAddress(place.display_name);
    setFormData({ ...formData, location: { lat: parseFloat(place.lat), lng: parseFloat(place.lon), address: place.display_name } });
    setSuggestions([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/traffic", formData);
      // Success response notification
      toast.success("Incident broadcast completed successfully");
      setFormData({ title: "", description: "", incidentType: "accident", severity: "low", status: "slow", location: { lat: 28.6139, lng: 77.2090, address: "New Delhi" } });
      setSearchAddress(""); setSelectedAddress(""); setSuggestions([]);
    } catch (e) { 
      // Replace browser alert with toast error
      toast.error(e.response?.data?.message || "Failed to add traffic update"); 
    }
  };

  const handleDelete = async (id) => { 
    try { 
      await API.delete(`/traffic/${id}`); 
      toast.success("Incident data log removed completely");
    } catch (e) { 
      // Replace browser alert with toast error
      toast.error(e.response?.data?.message || "Operation failed"); 
    } 
  };
  
  const resolveIncident = async (id) => { 
    try { 
      await API.put(`/traffic/resolve/${id}`); 
      toast.success("Incident marker flagged as resolved");
    } catch (e) { 
      // Replace browser alert with toast error
      toast.error(e.response?.data?.message || "Operation failed"); 
    } 
  };
  
  const startEdit = (item) => { setEditingId(item._id); setEditData({ title: item.title, description: item.description, incidentType: item.incidentType, severity: item.severity, status: item.status }); };
  const cancelEdit = () => setEditingId(null);
  
  const saveEdit = async (id) => { 
    try { 
      await API.put(`/traffic/${id}`, editData); 
      setEditingId(null); 
      toast.success("Incident updates saved to global matrix");
    } catch (e) { 
      // Replace browser alert with toast error
      toast.error("Failed to commit live dashboard updates"); 
    } 
  };

  const processedTraffic = traffic.filter((item) => {
    const s = searchTerm.toLowerCase();
    return item.title?.toLowerCase().includes(s) || item.description?.toLowerCase().includes(s) || item.location?.address?.toLowerCase().includes(s) || item.incidentType?.toLowerCase().includes(s);
  }).sort((a, b) => {
    switch (sortBy) {
      case "newest": return new Date(b.createdAt) - new Date(a.createdAt);
      case "oldest": return new Date(a.createdAt) - new Date(b.createdAt);
      case "resolved": return (a.resolved === b.resolved) ? 0 : a.resolved ? -1 : 1;
      case "unresolved": return (a.resolved === b.resolved) ? 0 : a.resolved ? 1 : -1;
      case "high": return (b.severity === "high" ? 1 : 0) - (a.severity === "high" ? 1 : 0);
      case "low": return (b.severity === "low" ? 1 : 0) - (a.severity === "low" ? 1 : 0);
      default: return 0;
    }
  });

  const activeFeedTraffic = processedTraffic.filter((item) => !item.resolved);
  const resolvedDataList = processedTraffic.filter((item) => item.resolved);

  const getFilteredItems = (tf) => {
    const todayStr = new Date().toDateString();
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    const currM = new Date().getMonth(), currY = new Date().getFullYear();
    const tgtDate = new Date();
    switch (tf) {
      case "day": return processedTraffic.filter((i) => new Date(i.createdAt).toDateString() === todayStr);
      case "week": return processedTraffic.filter((i) => new Date(i.createdAt) >= weekAgo);
      case "month": return processedTraffic.filter((i) => { const d = new Date(i.createdAt); return d.getMonth() === currM && d.getFullYear() === currY; });
      case "year": return processedTraffic.filter((i) => new Date(i.createdAt).getFullYear() === currY);
      case "3years": tgtDate.setFullYear(tgtDate.getFullYear() - 3); return processedTraffic.filter((i) => new Date(i.createdAt) >= tgtDate);
      case "5years": tgtDate.setFullYear(tgtDate.getFullYear() - 5); return processedTraffic.filter((i) => new Date(i.createdAt) >= tgtDate);
      default: return processedTraffic;
    }
  };

  const mScope = getFilteredItems(metricsTimeframe);
  const cScope = getFilteredItems(chartTimeframe);

  const pieData = [
    { name: "Accident", value: cScope.filter(t => t.incidentType === "accident").length },
    { name: "Road Block", value: cScope.filter(t => t.incidentType === "roadblock").length },
    { name: "Congestion", value: cScope.filter(t => t.incidentType === "congestion").length },
    { name: "Diversion", value: cScope.filter(t => t.incidentType === "diversion").length },
    { name: "Construction", value: cScope.filter(t => t.incidentType === "construction").length },
    { name: "Signal Failure", value: cScope.filter(t => t.incidentType === "signal_failure").length },
  ].filter(i => i.value > 0);

  const generateLineChartData = () => {
    const b = {}; const types = ["accident", "roadblock", "congestion", "diversion", "construction", "signal_failure"];
    const init = (k) => { b[k] = { name: k, total: 0 }; types.forEach(t => b[k][t] = 0); };
   
    if (chartTimeframe === "day") { for (let i = 0; i < 24; i += 4) init(`${i}:00`); cScope.forEach(i => { const k = `${Math.floor(new Date(i.createdAt).getHours() / 4) * 4}:00`; b[k].total++; b[k][i.incidentType]++; }); }
    else if (chartTimeframe === "week") { const ds = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); init(ds[d.getDay()]); } cScope.forEach(i => { const k = ds[new Date(i.createdAt).getDay()]; if(b[k]) { b[k].total++; b[k][i.incidentType]++; } }); }
    else if (chartTimeframe === "month") { for (let i = 1; i <= 31; i += 5) init(`Day ${i}`); cScope.forEach(i => { const k = `Day ${Math.floor((new Date(i.createdAt).getDate() - 1) / 5) * 5 + 1}`; if(b[k]){ b[k].total++; b[k][i.incidentType]++; }}); }
    else if (chartTimeframe === "year") { const ms = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]; ms.forEach(init); cScope.forEach(i => { const k = ms[new Date(i.createdAt).getMonth()]; b[k].total++; b[k][i.incidentType]++; }); }
    else { const cY = new Date().getFullYear(), span = chartTimeframe === "3years" ? 3 : chartTimeframe === "5years" ? 5 : 10; for (let i = span - 1; i >= 0; i--) init(String(cY - i)); cScope.forEach(i => { const k = String(new Date(i.createdAt).getFullYear()); if(b[k]){ b[k].total++; b[k][i.incidentType]++; }}); }
    return Object.values(b);
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-white p-4 md:p-10 pt-20 md:pt-24 font-sans tracking-tight overflow-x-hidden">
     
      <div className="mb-6 border-b border-slate-900 pb-4 md:pb-6">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-100">Traffic Management Control</h1>
        <p className="text-xs md:text-sm text-slate-400 mt-1">Calibrated modular control interface.</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setShowMetrics(!showMetrics)} className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${showMetrics ? 'bg-slate-900 text-cyan-400 border-cyan-500/30' : 'bg-slate-900/40 text-slate-400 border-slate-800'}`}>📋 Metrics Panels</button>
        <button onClick={() => setShowGraphs(!showGraphs)} className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${showGraphs ? 'bg-slate-900 text-cyan-400 border-cyan-500/30' : 'bg-slate-900/40 text-slate-400 border-slate-800'}`}>📊 Visual Charts</button>
      </div>

      {showMetrics && (
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 mb-8 backdrop-blur-md w-full overflow-hidden">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-slate-800 pb-3 mb-4 w-full">
            <div className="flex gap-2 flex-wrap w-full lg:w-auto">
              <button onClick={() => setActiveMetricsTab("overview")} className={`px-3 py-1.5 text-[11px] md:text-xs font-medium rounded-lg transition-all ${activeMetricsTab === "overview" ? "bg-slate-800 text-white border border-slate-700" : "text-slate-400 hover:text-slate-200"}`}>Overview ({metricsTimeframe.toUpperCase()})</button>
              <button onClick={() => setActiveMetricsTab("severity")} className={`px-3 py-1.5 text-[11px] md:text-xs font-medium rounded-lg transition-all ${activeMetricsTab === "severity" ? "bg-slate-800 text-white border border-slate-700" : "text-slate-400 hover:text-slate-200"}`}>Breakdowns</button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800/80 w-full lg:w-auto">
              <span className="text-[9px] md:text-[10px] uppercase font-bold tracking-wider text-slate-500 px-1 md:px-2">Time:</span>
              {["day", "week", "month", "year", "3years", "5years", "all"].map((tf) => (
                <button key={tf} onClick={() => setMetricsTimeframe(tf)} className={`px-2 py-1 text-[9px] md:text-[11px] font-semibold uppercase tracking-wider rounded-lg transition-all ${metricsTimeframe === tf ? "bg-cyan-600 text-white" : "text-slate-400 hover:text-slate-300"}`}>{tf === "3years" ? "3 Y" : tf === "5years" ? "5 Y" : tf === "all" ? "All" : tf}</button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {activeMetricsTab === "overview" && (
              <>
                <div className="bg-slate-900/90 p-3 md:p-4 rounded-xl border border-slate-800/60"><p className="text-slate-400 text-[10px] md:text-xs font-medium">Total</p><h2 className="text-xl md:text-2xl font-bold mt-1">{mScope.length}</h2></div>
                <div className="bg-slate-900/90 p-3 md:p-4 rounded-xl border border-slate-800/60"><p className="text-red-400 text-[10px] md:text-xs font-medium">🚨 Active</p><h2 className="text-xl md:text-2xl font-bold mt-1 text-red-400">{mScope.filter(i => !i.resolved).length}</h2></div>
                <div className="bg-slate-900/90 p-3 md:p-4 rounded-xl border border-slate-800/60"><p className="text-emerald-400 text-[10px] md:text-xs font-medium">✅ Resolved</p><h2 className="text-xl md:text-2xl font-bold mt-1 text-emerald-400">{mScope.filter(i => i.resolved).length}</h2></div>
                <div className="bg-slate-900/90 p-3 md:p-4 rounded-xl border border-slate-800/60"><p className="text-purple-400 text-[10px] md:text-xs font-medium">🔥 High</p><h2 className="text-xl md:text-2xl font-bold mt-1 text-purple-400">{mScope.filter(t => t.severity === "high").length}</h2></div>
              </>
            )}
            {activeMetricsTab === "severity" && (
              <>
                <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800/60"><p className="text-red-400 text-[10px] md:text-xs font-medium">🚗 Acc</p><h2 className="text-lg md:text-xl font-bold mt-0.5">{mScope.filter(t => t.incidentType === "accident").length}</h2></div>
                <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800/60"><p className="text-orange-400 text-[10px] md:text-xs font-medium">🚧 Block</p><h2 className="text-lg md:text-xl font-bold mt-0.5">{mScope.filter(t => t.incidentType === "roadblock").length}</h2></div>
                <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800/60"><p className="text-yellow-400 text-[10px] md:text-xs font-medium">🚦 Congest</p><h2 className="text-lg md:text-xl font-bold mt-0.5">{mScope.filter(t => t.incidentType === "congestion").length}</h2></div>
                <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800/60"><p className="text-blue-400 text-[10px] md:text-xs font-medium">↪ Div</p><h2 className="text-lg md:text-xl font-bold mt-0.5">{mScope.filter(t => t.incidentType === "diversion").length}</h2></div>
                <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800/60"><p className="text-purple-400 text-[10px] md:text-xs font-medium">🏗 Const</p><h2 className="text-lg md:text-xl font-bold mt-0.5">{mScope.filter(t => t.incidentType === "construction").length}</h2></div>
                <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800/60"><p className="text-emerald-400 text-[10px] md:text-xs font-medium">🚥 Sig</p><h2 className="text-lg md:text-xl font-bold mt-0.5">{mScope.filter(t => t.incidentType === "signal_failure").length}</h2></div>
              </>
            )}
          </div>
        </div>
      )}

      {showGraphs && (
        <div className="mb-8 w-full overflow-hidden">
          <div className="flex flex-wrap lg:justify-end mb-4 bg-slate-900 border border-slate-800 p-2 rounded-xl w-full">
            {["day", "week", "month", "year", "3years", "5years", "all"].map((tf) => (
              <button key={tf} onClick={() => setChartTimeframe(tf)} className={`px-2 py-1 text-[9px] md:text-[11px] font-semibold uppercase tracking-wider rounded-lg transition-all ${chartTimeframe === tf ? "bg-cyan-600 text-white" : "text-slate-400 hover:text-slate-200"}`}>{tf === "3years" ? "3 Y" : tf === "5years" ? "5 Y" : tf === "all" ? "All Time" : tf}</button>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 w-full">
            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800/80 shadow-xl lg:col-span-2 w-full overflow-hidden">
              <h3 className="text-xs md:text-sm font-semibold text-slate-400 mb-1 tracking-wider uppercase">Distribution Matrix</h3>
              <p className="text-[9px] md:text-[11px] text-slate-500 mb-4 capitalize">Chart Window: {chartTimeframe}</p>
              <div style={{ width: "100%", height: 230 }}>
                {pieData.length > 0 ? (
                  <ResponsiveContainer><PieChart><Pie data={pieData} dataKey="value" nameKey="name" outerRadius={75} innerRadius={45} paddingAngle={4}>{pieData.map((e, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', borderColor: '#1e293b' }} /></PieChart></ResponsiveContainer>
                ) : (<div className="h-full flex items-center justify-center text-xs text-slate-500 italic">No updates in timeline bounds.</div>)}
              </div>
            </div>
            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800/80 shadow-xl lg:col-span-3 w-full overflow-hidden">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                <div><h3 className="text-xs md:text-sm font-semibold text-slate-400 tracking-wider uppercase">Trend Analysis</h3><p className="text-[9px] md:text-[11px] text-slate-500 capitalize">Chart Window: {chartTimeframe}</p></div>
                <select value={lineChartMode} onChange={(e) => setLineChartMode(e.target.value)} className="w-full sm:w-auto bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-[10px] md:text-[11px] text-slate-300 outline-none">
                  <option value="all">📈 All Types</option><option value="accident">🚗 Accidents</option><option value="roadblock">🚧 Road Blocks</option>
                  <option value="congestion">🚦 Congestions</option><option value="diversion">↪ Diversions</option><option value="construction">🏗 Construction</option><option value="signal_failure">🚥 Signal Failure</option>
                </select>
              </div>
              <div style={{ width: "100%", height: 215, marginLeft: "-15px" }}>
                <ResponsiveContainer>
                  <LineChart data={generateLineChartData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={9} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={9} tickLine={false} width={30} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', borderColor: '#1e293b', fontSize: '11px' }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '9px', pt: 10 }} />
                    {lineChartMode === "all" ? (
                      <>
                        <Line name="All" type="monotone" dataKey="total" stroke={TYPE_COLORS.all} strokeWidth={2} dot={{ r: 2 }} />
                        <Line name="Acc" type="monotone" dataKey="accident" stroke={TYPE_COLORS.accident} strokeWidth={1} dot={false} />
                        <Line name="Block" type="monotone" dataKey="roadblock" stroke={TYPE_COLORS.roadblock} strokeWidth={1} dot={false} />
                        <Line name="Congst" type="monotone" dataKey="congestion" stroke={TYPE_COLORS.congestion} strokeWidth={1} dot={false} />
                      </>
                    ) : (
                      <Line name={`${lineChartMode.replace('_', ' ')}`} type="monotone" dataKey={lineChartMode} stroke={TYPE_COLORS[lineChartMode]} strokeWidth={3} dot={{ r: 4 }} />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {(user?.role === "admin" || user?.role === "authority") && (
        <form onSubmit={handleSubmit} className="bg-slate-900 p-5 md:p-6 rounded-2xl mb-8 border border-slate-800 w-full overflow-hidden">
          <h2 className="text-lg md:text-xl font-bold mb-4">Add New Incident Log</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" placeholder="Incident Title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="p-3 rounded-xl bg-slate-800/80 text-white text-sm outline-none border border-slate-700/50" required />
            <select value={formData.incidentType} onChange={(e) => setFormData({ ...formData, incidentType: e.target.value })} className="p-3 rounded-xl bg-slate-800/80 text-white text-sm border border-slate-700/50">
              <option value="accident">🚗 Accident</option><option value="roadblock">🚧 Road Block</option><option value="congestion">🚦 Congestion</option>
              <option value="diversion">↪ Diversion</option><option value="construction">🏗 Construction</option><option value="signal_failure">🚥 Signal Failure</option>
            </select>
          </div>
          <textarea placeholder="Detailed description..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full p-3 mt-4 rounded-xl bg-slate-800/80 text-white text-sm outline-none border border-slate-700/50" rows="2" required />
          <div className="mt-4 relative">
            <input type="text" placeholder="Search address..." value={searchAddress} onChange={(e) => fetchSuggestions(e.target.value)} className="w-full p-3 rounded-xl bg-slate-800/80 text-white text-sm outline-none border border-slate-700/50" />
            {suggestions.length > 0 && (
              <div className="absolute z-[999] w-full bg-slate-800 border border-slate-700 rounded-xl mt-2 max-h-48 overflow-y-auto shadow-2xl">
                {suggestions.map((place) => <div key={place.place_id} onClick={() => handleSelectSuggestion(place)} className="p-3 hover:bg-slate-700 cursor-pointer text-xs border-b border-slate-700/60 last:border-0">{place.display_name}</div>)}
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <select value={formData.severity} onChange={(e) => setFormData({ ...formData, severity: e.target.value })} className="p-3 rounded-xl bg-slate-800/80 text-white text-sm border border-slate-700/50"><option value="low">Low Severity</option><option value="medium">Medium</option><option value="high">High</option></select>
            <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="p-3 rounded-xl bg-slate-800/80 text-white text-sm border border-slate-700/50"><option value="normal">Normal</option><option value="slow">Slow</option><option value="blocked">Blocked</option></select>
          </div>
          <button className="mt-4 w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 px-5 py-3 rounded-xl font-medium text-sm transition-all text-white">Deploy Notification</button>
        </form>
      )}

      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row gap-4 mb-6 shadow-lg w-full">
        <div className="relative flex-1 w-full">
          <input type="text" placeholder="Search targets..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none" />
          <span className="absolute left-3.5 top-3 text-slate-500 text-xs">🔍</span>
        </div>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full md:w-48 bg-slate-955 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 outline-none">
          <option value="newest">Newest Entries</option><option value="oldest">Oldest History</option><option value="high">Critical Severity</option><option value="low">Minor Severity</option>
        </select>
      </div>

      <div className="space-y-4 w-full overflow-hidden">
        <h2 className="text-sm md:text-md font-bold tracking-wider uppercase text-red-400/90 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-red-500 animate-ping"/> Active Feed Stream</h2>
        {activeFeedTraffic.map((item) => {
          const bColor = { accident: "border-l-red-500", roadblock: "border-l-orange-500", congestion: "border-l-yellow-500", diversion: "border-l-blue-500", construction: "border-l-purple-500", signal_failure: "border-l-green-500" }[item.incidentType] || "border-l-slate-800";
          const bgCol = { accident: "bg-red-950/20 border-red-900/30", roadblock: "bg-orange-950/20 border-orange-900/30", congestion: "bg-yellow-950/10 border-yellow-900/20", diversion: "bg-blue-950/20 border-blue-900/30", construction: "bg-purple-950/20 border-purple-900/30", signal_failure: "bg-emerald-950/20 border-emerald-900/30" }[item.incidentType] || "bg-slate-900/60 border-slate-800/80";
         
          return (
            <div key={item._id} className={`p-4 md:p-5 border rounded-r-2xl border-y border-r rounded-l-md relative ${bColor} ${bgCol} border-l-4 w-full overflow-hidden break-words`}>
              <div className="flex flex-col md:flex-row justify-between items-start gap-3 w-full">
                <div className="flex-1 w-full">
                  {editingId === item._id ? (
                    <input value={editData.title} onChange={(e) => setEditData({ ...editData, title: e.target.value })} className="bg-slate-800 px-3 py-1.5 text-sm rounded-lg w-full text-white outline-none border border-slate-700" />
                  ) : (<h3 className="text-lg md:text-xl font-bold tracking-tight text-slate-100">{item.title}</h3>)}
                  <div className="flex flex-wrap gap-x-3 gap-y-1 items-center mt-1 text-[10px] md:text-xs text-slate-400">
                    <span className="text-cyan-400 font-medium capitalize">{item.incidentType}</span><span>•</span><span>{new Date(item.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <span className="text-[9px] md:text-[10px] uppercase tracking-widest bg-slate-900/80 border border-slate-700/80 font-bold px-2 py-1 rounded-md text-slate-300">{item.status}</span>
                  {!item.resolved && (user?.role === "admin" || user?.role === "authority") && (<button onClick={() => resolveIncident(item._id)} className="bg-emerald-600 px-3 py-1 text-[10px] md:text-xs font-semibold rounded-lg text-white">Resolve</button>)}
                  {(user?.role === "admin" || user?.role === "authority") && editingId !== item._id && (<button onClick={() => startEdit(item)} className="bg-slate-800 border px-3 py-1 rounded-lg text-[10px] md:text-xs">Edit</button>)}
                </div>
              </div>
              {editingId === item._id ? (<textarea value={editData.description} onChange={(e) => setEditData({ ...editData, description: e.target.value })} className="bg-slate-800 mt-3 p-3 rounded-lg w-full text-sm text-white" />) : (<p className="mt-3 text-xs md:text-sm text-slate-300 leading-relaxed">{item.description}</p>)}
              {editingId === item._id && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-4">
                  <select value={editData.incidentType} onChange={(e) => setEditData({ ...editData, incidentType: e.target.value })} className="bg-slate-800 p-2 rounded-lg text-xs text-white"><option value="accident">Accident</option><option value="roadblock">Road Block</option><option value="congestion">Congestion</option></select>
                  <select value={editData.severity} onChange={(e) => setEditData({ ...editData, severity: e.target.value })} className="bg-slate-800 p-2 rounded-lg text-xs text-white"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>
                  <select value={editData.status} onChange={(e) => setEditData({ ...editData, status: e.target.value })} className="bg-slate-800 p-2 rounded-lg text-xs text-white"><option value="normal">Normal</option><option value="slow">Slow</option><option value="blocked">Blocked</option></select>
                  <div className="col-span-1 sm:col-span-3 flex gap-2 justify-end mt-1"><button onClick={() => saveEdit(item._id)} className="bg-emerald-600 px-4 py-1.5 rounded-lg text-xs">Save</button><button onClick={cancelEdit} className="bg-slate-700 px-4 py-1.5 rounded-lg text-xs">Cancel</button></div>
                </div>
              )}
              <div className="mt-4 pt-3 border-t border-slate-800/40 flex flex-col sm:flex-row gap-2 text-[10px] text-slate-400">
                <span className="flex-1 truncate">📍 {item.location?.address}</span>
                <span className="sm:text-center">Severity: <strong className="text-slate-300 capitalize">{item.severity}</strong></span>
                <span className="sm:text-right">Logger: {item.createdBy?.name || "System"}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-12 bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl w-full overflow-hidden">
        <button onClick={() => setShowResolvedTable(!showResolvedTable)} className="w-full px-4 md:px-6 py-4 flex justify-between items-center bg-slate-900 hover:bg-slate-800/50 text-left">
          <div className="flex items-center gap-3">
            <span className="text-lg md:text-xl">🗄️</span>
            <div><h3 className="text-sm md:text-md font-bold text-emerald-400">Archived Resolved Data Logs</h3><p className="text-[10px] md:text-xs text-slate-500">Historical records resolved by network supervisors ({resolvedDataList.length})</p></div>
          </div>
          <span className={`text-slate-400 text-lg transition-transform ${showResolvedTable ? 'rotate-180' : ''}`}>▼</span>
        </button>
        {showResolvedTable && (
          <div className="px-4 md:px-6 pb-6 border-t border-slate-800/80 w-full overflow-x-auto">
            <table className="w-full text-left text-[10px] md:text-xs whitespace-nowrap">
              <thead><tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider"><th className="py-3 px-2">Title</th><th className="py-3 px-2">Location</th><th className="py-3 px-2">Agent</th><th className="py-3 px-2">Time</th></tr></thead>
              <tbody className="divide-y divide-slate-800/40">
                {resolvedDataList.map((inc) => (<tr key={inc._id}><td className="py-3 px-2 text-slate-200">{inc.title}</td><td className="py-3 px-2 text-slate-400 max-w-[100px] md:max-w-xs truncate">{inc.location?.address}</td><td className="py-3 px-2 text-cyan-400">{inc.resolvedBy?.name || "Admin"}</td><td className="py-3 px-2 text-slate-400">{new Date(inc.resolvedAt).toLocaleDateString()}</td></tr>))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

export default Dashboard;


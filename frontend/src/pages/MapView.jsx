import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { io } from "socket.io-client";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import L from "leaflet";

// Step 2: Import the toast function
import { toast } from "react-toastify";

const socket = io(import.meta.env.VITE_API_URL.replace("/api", ""));

const markerColors = {
  accident: "red",
  roadblock: "orange",
  congestion: "yellow",
  diversion: "blue",
  construction: "violet",
  signal_failure: "green",
};

const getMarkerIcon = (type) => {
  return new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${
      markerColors[type] || "blue"
    }.png`,
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  });
};

const LocationMarker = ({ setSelectedPosition }) => {
  useMapEvents({ click(e) { setSelectedPosition(e.latlng); } });
  return null;
};

const MapView = () => {
  const { user } = useAuth();
  const [traffic, setTraffic] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [showLegend, setShowLegend] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [searchAddress, setSearchAddress] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  const [formData, setFormData] = useState({
    title: "", description: "", incidentType: "accident", severity: "low", status: "slow",
  });

  const fetchTraffic = async () => {
    try { const response = await API.get("/traffic"); setTraffic(response.data.data ?? response.data); }
    catch (error) { console.log(error); }
  };

  useEffect(() => {
    fetchTraffic();
    socket.on("newTraffic", (data) => setTraffic((prev) => [data, ...prev]));
    return () => socket.off("newTraffic");
  }, []);

  useEffect(() => {
    const fetchAddress = async () => {
      if (!selectedPosition) return;
      try {
        setLoadingLocation(true);
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${selectedPosition.lat}&lon=${selectedPosition.lng}`);
        const data = await response.json();
        setSelectedAddress(data.display_name || "Unknown Location");
      } catch (error) {
        setSelectedAddress("Unknown Location");
      } finally {
        setLoadingLocation(false);
      }
    };
    fetchAddress();
  }, [selectedPosition]);

  const fetchSuggestions = async (value) => {
    setSearchAddress(value);
    if (value.length < 2) { setSuggestions([]); return; }
    try {
      const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(value)}&limit=8`);
      const data = await response.json();
      setSuggestions(data.features || []);
    } catch (error) { console.log(error); }
  };

  const handleSelectSuggestion = (place) => {
    const lng = place.geometry.coordinates[0];
    const lat = place.geometry.coordinates[1];
    const address = [place.properties.name, place.properties.city, place.properties.state, place.properties.country].filter(Boolean).join(", ");
    setSelectedPosition({ lat, lng });
    setSelectedAddress(address);
    setSearchAddress(address);
    setSuggestions([]);
  };

  const filteredTraffic = selectedFilter === "all" ? traffic : traffic.filter((item) => item.incidentType === selectedFilter);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPosition) {
      return toast.warning("Please select location on the map");
    }
    try {
      await API.post("/traffic", { ...formData, location: { lat: selectedPosition.lat, lng: selectedPosition.lng, address: selectedAddress } });
      toast.success("Incident deployed and plotted on map interface");
      setFormData({ title: "", description: "", incidentType: "accident", severity: "low", status: "slow" });
      setSelectedPosition(null); setSelectedAddress(""); setSearchAddress(""); setSuggestions([]);
    } catch (error) { 
      toast.error(error.response?.data?.message || "Failed to create incident"); 
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-white p-4 md:p-10 pt-20 md:pt-24 font-sans tracking-tight overflow-x-hidden">
      
      <div className="mb-6 border-b border-slate-900 pb-4 md:pb-6">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-100">Live Traffic Map</h1>
        <p className="text-xs md:text-sm text-slate-400 mt-1">Search locations or click directly on the map to view or report live traffic conditions.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 w-full max-w-full">
        
        {/* SIDEBAR PANEL */}
        <div className="lg:col-span-4 flex flex-col gap-6 w-full max-w-full">
          {(user?.role === "admin" || user?.role === "authority") ? (
            <form onSubmit={handleSubmit} className="bg-slate-900 p-5 md:p-6 rounded-2xl border border-slate-800 shadow-xl w-full">
              <h2 className="text-lg md:text-xl font-bold mb-4">Add New Incident Log</h2>

              <input type="text" placeholder="Incident Title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full p-3 mb-4 rounded-xl bg-slate-800/80 text-white text-sm outline-none border border-slate-700/50 focus:border-cyan-500 transition" />
              <textarea placeholder="Detailed description..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full p-3 mb-4 rounded-xl bg-slate-800/80 text-white text-sm outline-none border border-slate-700/50 focus:border-cyan-500 transition" rows="3" />

              <div className="relative mb-4 w-full">
                <input type="text" placeholder="Search location address..." value={searchAddress} onChange={(e) => fetchSuggestions(e.target.value)} className="w-full p-3 rounded-xl bg-slate-800/80 text-white text-sm outline-none border border-slate-700/50 focus:border-cyan-500 transition" />
                {suggestions.length > 0 && (
                  <div className="absolute z-[9999] w-full bg-slate-800 border border-slate-700 rounded-xl mt-2 max-h-48 overflow-y-auto shadow-2xl">
                    {suggestions.map((place, index) => (
                      <div key={index} onClick={() => handleSelectSuggestion(place)} className="p-3 hover:bg-slate-700 cursor-pointer text-xs border-b border-slate-700/60 last:border-0">
                        <div className="font-medium text-slate-200">{place.properties.name}</div>
                        <div className="text-slate-400 mt-0.5">{[place.properties.city, place.properties.state, place.properties.country].filter(Boolean).join(", ")}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <select value={formData.incidentType} onChange={(e) => setFormData({ ...formData, incidentType: e.target.value })} className="w-full p-3 mb-4 rounded-xl bg-slate-800/80 text-white text-sm border border-slate-700/50">
                <option value="accident">🚗 Accident</option><option value="roadblock">🚧 Road Block</option><option value="congestion">🚦 Congestion</option>
                <option value="diversion">↪ Diversion</option><option value="construction">🏗 Construction</option><option value="signal_failure">🚥 Signal Failure</option>
              </select>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <select value={formData.severity} onChange={(e) => setFormData({ ...formData, severity: e.target.value })} className="w-full p-3 rounded-xl bg-slate-800/80 text-white text-sm border border-slate-700/50">
                  <option value="low">Low Severity</option><option value="medium">Med Severity</option><option value="high">High Severity</option>
                </select>
                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full p-3 rounded-xl bg-slate-800/80 text-white text-sm border border-slate-700/50">
                  <option value="normal">Normal</option><option value="slow">Slow</option><option value="blocked">Blocked</option>
                </select>
              </div>

              {(selectedPosition || selectedAddress) && (
                <div className="bg-slate-950 p-4 rounded-xl mb-4 border border-slate-800 overflow-hidden break-words">
                  <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-2">Selected Location</p>
                  {loadingLocation ? (
                    <p className="text-cyan-400 text-sm">Fetching address...</p>
                  ) : (
                    <>
                      <p className="text-cyan-400 text-xs md:text-sm mb-2 font-medium">{selectedAddress}</p>
                      <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
                        <p className="text-[10px] text-slate-400 font-mono">LAT: {selectedPosition?.lat?.toFixed(6)}</p>
                        <p className="text-[10px] text-slate-400 font-mono">LNG: {selectedPosition?.lng?.toFixed(6)}</p>
                      </div>
                    </>
                  )}
                </div>
              )}
              <button className="w-full bg-cyan-600 hover:bg-cyan-500 px-5 py-3 rounded-xl font-medium transition-all text-sm mt-2 text-white">Deploy Notification</button>
            </form>
          ) : (
            <>
              {/* COMPREHENSIVE LIVE STATS FOR MOBILE */}
              <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 shadow-xl w-full">
                <h3 className="text-sm font-semibold text-slate-400 mb-4 tracking-wider uppercase">Traffic Overview</h3>
                <div className="grid grid-cols-2 gap-3 w-full">
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 col-span-2 flex justify-between items-center">
                    <p className="text-slate-400 text-[11px] font-medium uppercase">Total Incidents</p>
                    <h2 className="text-xl font-bold text-slate-100">{traffic.length}</h2>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 col-span-2 flex justify-between items-center">
                    <p className="text-red-400 text-[11px] font-medium uppercase">Critical Severity</p>
                    <h2 className="text-xl font-bold text-red-400">{traffic.filter((t) => t.severity === "high").length}</h2>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <p className="text-red-500 text-[9px] md:text-[10px] font-medium uppercase">Accidents</p>
                    <h2 className="text-lg font-bold mt-0.5 text-red-500">{traffic.filter((t) => t.incidentType === "accident").length}</h2>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <p className="text-orange-500 text-[9px] md:text-[10px] font-medium uppercase">Road Blocks</p>
                    <h2 className="text-lg font-bold mt-0.5 text-orange-500">{traffic.filter((t) => t.incidentType === "roadblock").length}</h2>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <p className="text-yellow-400 text-[9px] md:text-[10px] font-medium uppercase">Congestion</p>
                    <h2 className="text-lg font-bold mt-0.5 text-yellow-400">{traffic.filter((t) => t.incidentType === "congestion").length}</h2>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <p className="text-blue-400 text-[9px] md:text-[10px] font-medium uppercase">Diversions</p>
                    <h2 className="text-lg font-bold mt-0.5 text-blue-400">{traffic.filter((t) => t.incidentType === "diversion").length}</h2>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <p className="text-purple-400 text-[9px] md:text-[10px] font-medium uppercase">Construction</p>
                    <h2 className="text-lg font-bold mt-0.5 text-purple-400">{traffic.filter((t) => t.incidentType === "construction").length}</h2>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <p className="text-emerald-400 text-[9px] md:text-[10px] font-medium uppercase">Signal Fail</p>
                    <h2 className="text-lg font-bold mt-0.5 text-emerald-400">{traffic.filter((t) => t.incidentType === "signal_failure").length}</h2>
                  </div>
                </div>
              </div>

              {/* RECENT INCIDENTS */}
              <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 md:p-5 shadow-xl w-full">
                <h3 className="text-sm font-semibold text-slate-400 mb-4 tracking-wider uppercase">Recent Alerts</h3>
                <div className="space-y-3 max-h-60 md:max-h-80 overflow-y-auto pr-2">
                  {traffic.slice(0, 5).map((item) => (
                    <div key={item._id} className="bg-slate-950 border border-slate-800/60 rounded-xl p-3 hover:border-slate-700 transition w-full break-words">
                      <p className="font-bold text-sm text-slate-200">{item.title}</p>
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{item.location?.address}</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className="text-[9px] md:text-[10px] uppercase font-bold tracking-wider text-cyan-400">{item.incidentType}</span>
                        <span className="text-[9px] text-slate-600">•</span>
                        <span className="text-[9px] md:text-[10px] text-slate-500 uppercase">{item.severity}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* MAP PANEL */}
        <div className="lg:col-span-8 flex flex-col gap-4 w-full max-w-full">
          
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-lg w-full">
            <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 px-1 md:px-2 w-full sm:w-auto">Filters:</span>
              {[
                { label: "All", value: "all" }, { label: "🚗 Acc", value: "accident" }, { label: "🚧 Block", value: "roadblock" },
                { label: "🚦 Congest", value: "congestion" }, { label: "↪ Div", value: "diversion" }, { label: "🏗 Const", value: "construction" }, { label: "🚥 Sig", value: "signal_failure" }
              ].map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setSelectedFilter(filter.value)}
                  className={`px-2 md:px-3 py-1.5 text-[10px] md:text-xs font-semibold rounded-lg transition-all ${selectedFilter === filter.value ? "bg-cyan-600 text-white shadow-md" : "bg-slate-950 text-slate-400 border border-slate-800 hover:bg-slate-800"}`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <div className="border-t border-slate-800 mt-3 md:mt-4 pt-3">
              <button onClick={() => setShowLegend(!showLegend)} className="text-[11px] md:text-xs font-semibold text-cyan-400 flex items-center gap-2 hover:text-cyan-300 transition">
                <span>{showLegend ? "▼" : "►"}</span> Map Legend
              </button>
              {showLegend && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-2 gap-x-2 md:gap-x-4 mt-3 bg-slate-950 p-3 rounded-xl border border-slate-800 text-[9px] md:text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                  <div className="flex items-center gap-1.5"><span className="w-2 md:w-2.5 h-2 md:h-2.5 rounded-full bg-red-500"></span>Accident</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 md:w-2.5 h-2 md:h-2.5 rounded-full bg-orange-500"></span>Road Block</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 md:w-2.5 h-2 md:h-2.5 rounded-full bg-yellow-400"></span>Congestion</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 md:w-2.5 h-2 md:h-2.5 rounded-full bg-blue-500"></span>Diversion</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 md:w-2.5 h-2 md:h-2.5 rounded-full bg-violet-500"></span>Construction</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 md:w-2.5 h-2 md:h-2.5 rounded-full bg-green-500"></span>Signal Failure</div>
                </div>
              )}
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-slate-800/80 shadow-xl z-0 bg-slate-900 w-full h-[50vh] md:h-[75vh]">
            <MapContainer center={[22.9734, 78.6569]} zoom={5} style={{ height: "100%", width: "100%", zIndex: 0 }}>
              <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <LocationMarker setSelectedPosition={setSelectedPosition} />
              {selectedPosition && (
                <Marker position={[selectedPosition.lat, selectedPosition.lng]}>
                  <Popup><div className="text-slate-800 font-sans"><h2 className="font-bold text-sm border-b pb-1 mb-1">Selected Target</h2><p className="text-xs">{selectedAddress}</p></div></Popup>
                </Marker>
              )}
              {Array.isArray(filteredTraffic) && filteredTraffic.map((item) => (
                <Marker key={item._id} icon={getMarkerIcon(item.incidentType)} position={[item.location?.lat || 22.9734, item.location?.lng || 78.6569]}>
                  <Popup>
                    <div className="text-slate-800 font-sans w-40 md:w-48">
                      <h2 className="font-bold text-[13px] md:text-sm text-slate-900 mb-1 leading-tight">{item.title}</h2>
                      <p className="text-[11px] md:text-xs text-slate-600 mb-2 pb-2 border-b border-slate-200">{item.description}</p>
                      <div className="grid grid-cols-2 gap-1 text-[9px] md:text-[10px] uppercase font-bold tracking-wider mb-2">
                        <div><p className="text-slate-400 text-[8px] md:text-[9px]">Type</p><p className="text-cyan-600">{item.incidentType}</p></div>
                        <div><p className="text-slate-400 text-[8px] md:text-[9px]">Severity</p><p className={item.severity === 'high' ? 'text-red-600' : item.severity === 'medium' ? 'text-orange-500' : 'text-green-600'}>{item.severity}</p></div>
                      </div>
                      <p className="text-[9px] md:text-[10px] text-slate-500 truncate mt-1 pt-1 border-t border-slate-100">📍 {item.location?.address}</p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

        </div>
      </div>
    </div>
  );
};

export default MapView;


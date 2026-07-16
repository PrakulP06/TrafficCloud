import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import { toast } from "react-toastify";

const Home = () => {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const [activeTech, setActiveTech] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
      setCurrentDate(now.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const techStack = [
    { name: "React", desc: "Drives the modular, state-driven user interface. Handles complex front-end routing and component lifecycle for real-time map rendering and dashboard metrics." },
    { name: "Express", desc: "Serves as the robust backend API framework. Manages RESTful route handling for user authentication, incident logging, and data retrieval." },
    { name: "MongoDB", desc: "Acts as the primary NoSQL database. Stores user profiles, hashed credentials, and geo-indexed traffic incident logs for rapid, flexible querying." },
    { name: "Socket.IO", desc: "Powers the real-time WebSocket connection. Pushes live traffic updates and incident resolutions instantly to all connected clients without requiring page refreshes." },
    { name: "JWT", desc: "Handles secure stateless authentication. Encrypts user roles and access permissions, ensuring only authorized personnel can deploy or modify alerts." },
    { name: "Leaflet", desc: "Provides the interactive mapping engine. Renders custom geo-coordinate markers, popups, and map tiles for the live geographic traffic visualization." },
    { name: "Node.js", desc: "The core runtime environment powering the backend server, efficiently managing asynchronous network requests, database connections, and WebSocket streams." },
    { name: "Tailwind CSS", desc: "The utility-first styling framework responsible for the calibrated, responsive, and consistent dark-mode UI design across the entire platform." }
  ];

  const toggleTech = (name) => setActiveTech(activeTech === name ? null : name);

  return (
    <div className="relative min-h-screen w-full bg-slate-950 text-slate-200 font-sans tracking-tight pt-24 px-4 md:px-10 overflow-x-hidden selection:bg-cyan-500/30 selection:text-cyan-100">
      
      <div className="pointer-events-none absolute top-[-5%] left-[-10%] w-[300px] h-[300px] md:w-[600px] md:h-[600px] bg-cyan-600/10 blur-[100px] md:blur-[150px] rounded-full -z-10" />
      <div className="pointer-events-none absolute bottom-[-5%] right-[-10%] w-[300px] h-[300px] md:w-[600px] md:h-[600px] bg-blue-800/10 blur-[100px] md:blur-[150px] rounded-full -z-10" />

      <div className="max-w-6xl mx-auto flex justify-center md:justify-end mb-12 relative z-10 w-full overflow-x-auto">
        <div className="flex gap-3 md:gap-4 bg-slate-900/90 border border-slate-800/80 px-3 md:px-4 py-2 rounded-lg text-[9px] md:text-[10px] uppercase font-bold tracking-widest text-slate-400 shadow-lg whitespace-nowrap">
          <span className="flex items-center gap-1.5"><span className="text-cyan-500">📅</span> {currentDate || "SYNCING..."}</span>
          <span className="text-slate-700">|</span>
          <span className="flex items-center gap-1.5"><span className="text-cyan-500">⏰</span> {currentTime || "SYNCING..."}</span>
          <span className="text-slate-700">|</span>
          <span className="flex items-center gap-1.5"><span className="text-cyan-500">⛅</span> 34°C (VARANASI)</span>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center text-center py-10 md:py-16 relative z-10 max-w-5xl mx-auto">
        <span className="text-[10px] md:text-[11px] font-bold tracking-widest uppercase bg-slate-900/80 border border-slate-800 text-cyan-400 px-4 py-1.5 rounded-full mb-6 shadow-sm">
          TrafficCloud Network
        </span>
        
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tighter leading-tight text-slate-100">
          Cloud-Based <br className="hidden md:block" /> 
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Traffic Intelligence</span>
        </h1>
        
        <p className="mt-6 text-base md:text-xl text-slate-400 max-w-2xl leading-relaxed px-2">
          Real-time, calibrated traffic monitoring and incident routing for authorities, administrators, and verified citizens.
        </p>

        <div className="flex gap-4 mt-8 md:mt-10 flex-col sm:flex-row w-full sm:w-auto px-4 relative z-20">
          {user ? (
            <Link to="/dashboard" className="bg-cyan-600 hover:bg-cyan-500 px-8 py-3.5 rounded-xl text-sm font-semibold transition-all shadow-lg w-full sm:w-auto">
              Access Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 px-8 py-3.5 rounded-xl text-sm font-semibold transition-all shadow-lg w-full sm:w-auto">
                Authenticate Login
              </Link>
              <Link to="/register" className="bg-cyan-600 hover:bg-cyan-500 px-8 py-3.5 rounded-xl text-sm font-semibold transition-all shadow-lg w-full sm:w-auto text-white">
                Initialize Account
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto relative z-10 w-full">
        <div className="grid lg:grid-cols-3 gap-4 my-16 md:my-20">
          <div className="lg:col-span-2 bg-slate-900/90 rounded-2xl p-6 md:p-8 border border-slate-800/80 shadow-xl">
            <h2 className="text-xl md:text-2xl font-bold mb-3 text-slate-100 flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              Live Traffic Intelligence
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed max-w-lg">
              Monitor verified incidents in real time using cloud synchronization. Data streams are continuously updated and validated by network supervisors.
            </p>
          </div>

          <div className="bg-cyan-950/30 border border-cyan-900/50 rounded-2xl p-6 md:p-8 flex flex-col justify-between shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 md:w-32 md:h-32 bg-cyan-500/10 rounded-full blur-3xl"></div>
            <h2 className="text-xl font-bold text-cyan-400 tracking-tight">Instant Updates</h2>
            <p className="mt-3 text-cyan-100/70 text-sm leading-relaxed relative z-10">
              Socket.IO integration pushes new incidents to clients instantly, eliminating refresh latency.
            </p>
          </div>

          <div className="bg-slate-900/90 rounded-2xl p-6 md:p-8 border border-slate-800/80 shadow-xl">
            <p className="text-slate-500 text-[10px] font-bold tracking-wider uppercase mb-2">Protocol</p>
            <h2 className="text-lg font-bold text-slate-200">Secure JWT Auth</h2>
          </div>

          <div className="lg:col-span-2 bg-slate-900/90 rounded-2xl p-6 md:p-8 border border-slate-800/80 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-slate-500 text-[10px] font-bold tracking-wider uppercase mb-2">Access Control</p>
              <h2 className="text-lg font-bold text-slate-200">Role-Based Permissions</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="bg-slate-950 border border-slate-800 text-[9px] md:text-[10px] text-slate-400 uppercase font-bold tracking-wider px-3 py-1.5 rounded-lg">Public</span>
              <span className="bg-cyan-950/30 border border-cyan-900/50 text-[9px] md:text-[10px] text-cyan-400 uppercase font-bold tracking-wider px-3 py-1.5 rounded-lg">Authority</span>
              <span className="bg-purple-950/30 border border-purple-900/50 text-[9px] md:text-[10px] text-purple-400 uppercase font-bold tracking-wider px-3 py-1.5 rounded-lg">Admin</span>
            </div>
          </div>
        </div>

        <div className="my-16 md:my-24 pt-10">
          <h2 className="text-xs font-bold text-center mb-8 md:mb-10 tracking-widest uppercase text-slate-500">
            Platform Data Workflow
          </h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-6 md:p-8 shadow-xl">
              <div className="w-10 h-10 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center text-cyan-400 font-bold mb-6 shadow-inner">01</div>
              <h3 className="text-lg font-bold mb-2 text-slate-200">Report Generation</h3>
              <p className="text-sm text-slate-400 leading-relaxed">Incidents are logged into the system and plotted precisely via geographic coordinates.</p>
            </div>
            <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-6 md:p-8 shadow-xl">
              <div className="w-10 h-10 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center text-cyan-400 font-bold mb-6 shadow-inner">02</div>
              <h3 className="text-lg font-bold mb-2 text-slate-200">Authority Verification</h3>
              <p className="text-sm text-slate-400 leading-relaxed">Authenticated server matrix confirms parameters, severity, and incident type.</p>
            </div>
            <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-6 md:p-8 shadow-xl sm:col-span-2 md:col-span-1">
              <div className="w-10 h-10 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center text-cyan-400 font-bold mb-6 shadow-inner">03</div>
              <h3 className="text-lg font-bold mb-2 text-slate-200">Live Broadcast</h3>
              <p className="text-sm text-slate-400 leading-relaxed">WebSocket sinks distribute live state changes seamlessly across all active client dashboards.</p>
            </div>
          </div>
        </div>

        <div className="my-16 md:my-24">
          <h2 className="text-xs font-bold text-center mb-8 md:mb-10 tracking-widest uppercase text-slate-500">
            Core Architecture Stack
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {techStack.map((tech) => (
              <div
                key={tech.name}
                onClick={() => toggleTech(tech.name)}
                className={`cursor-pointer border rounded-2xl p-5 md:p-6 transition-all duration-300 shadow-md ${
                  activeTech === tech.name 
                    ? "bg-slate-900 border-cyan-500/40" 
                    : "bg-slate-950 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/50"
                }`}
              >
                <div className="flex justify-between items-center">
                  <h3 className={`text-sm font-bold tracking-wide transition-colors ${activeTech === tech.name ? "text-cyan-400" : "text-slate-300"}`}>
                    {tech.name}
                  </h3>
                  <span className={`text-xl font-light text-slate-500 transition-transform duration-300 ${activeTech === tech.name ? "rotate-45" : "rotate-0"}`}>
                    +
                  </span>
                </div>
                <div className={`grid transition-all duration-300 ease-in-out ${activeTech === tech.name ? "grid-rows-[1fr] opacity-100 mt-4 pt-4 border-t border-slate-800" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden">
                    <p className="text-sm text-slate-400 leading-relaxed">{tech.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="my-20 md:my-32 text-center relative z-10 max-w-4xl mx-auto bg-slate-900/40 border border-slate-800/80 p-8 md:p-12 rounded-3xl">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-100">Ready to Access the Grid?</h2>
          <p className="text-slate-400 mt-4 text-sm max-w-md mx-auto">Initialize your secure connection to view live updates.</p>
          <Link
            to={user ? "/dashboard" : "/login"}
            className="inline-block mt-8 bg-cyan-600 hover:bg-cyan-500 text-white px-8 md:px-10 py-3 md:py-3.5 rounded-xl text-sm font-bold transition-all shadow-lg"
          >
            {user ? "Enter Dashboard" : "Authenticate Now"}
          </Link>
        </div>

      </div>

      <footer className="border-t border-slate-900 mt-12 py-10 text-center relative z-10 w-full text-slate-500">
        <h2 className="text-sm font-bold tracking-widest text-slate-600 uppercase">TrafficCloud</h2>
        <p className="text-xs mt-1.5 text-slate-500">Cloud-Based Real-Time Traffic Information System</p>
        <p className="text-[9px] md:text-[10px] mt-6 tracking-widest uppercase text-slate-600 font-mono">© 2026 TrafficCloud Core Architecture.</p>
      </footer>
    </div>
  );
};

export default Home;


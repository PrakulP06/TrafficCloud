const ServerError = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex justify-center items-center p-6">
      <div className="text-center bg-slate-900 border border-slate-800 p-8 md:p-12 rounded-2xl max-w-lg shadow-2xl">
        <h1 className="text-7xl">⚠️</h1>
        <h2 className="text-3xl font-bold mt-6 text-slate-100">Server Unavailable</h2>
        <p className="mt-4 text-slate-400 text-sm leading-relaxed">
          Unable to connect to the TrafficCloud backend system. Please ensure the server is active or try again.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-8 bg-cyan-600 hover:bg-cyan-500 px-8 py-3 rounded-xl text-sm font-semibold transition-all shadow-lg"
        >
          Retry Connection
        </button>
      </div>
    </div>
  );
};

export default ServerError;
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-center items-center p-6">
      <h1 className="text-8xl font-black text-cyan-400">404</h1>
      <h2 className="text-3xl mt-6 font-bold">Page Not Found</h2>
      <p className="text-slate-400 mt-4 text-center max-w-sm">
        The page you are looking for does not exist in the TrafficCloud system.
      </p>
      <Link
        to="/"
        className="mt-10 bg-cyan-600 hover:bg-cyan-700 px-8 py-3 rounded-xl font-semibold transition-all shadow-lg"
      >
        Return to Safety
      </Link>
    </div>
  );
};

export default NotFound;
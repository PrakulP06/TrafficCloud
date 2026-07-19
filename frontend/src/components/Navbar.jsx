import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <nav className="fixed top-0 left-0 w-full bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 z-[9999]">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex justify-between items-center relative z-20">

        {/* LOGO */}
        <Link
          to="/"
          className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2"
        >
          <span className="text-cyan-500">🚦</span>
          Traffic<span className="text-cyan-400">Cloud</span>
        </Link>

        {/* MOBILE MENU BUTTON */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden text-slate-300 hover:text-cyan-400 focus:outline-none p-2"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isMobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden md:flex items-center gap-6 text-sm font-semibold tracking-wide">

          <Link to="/" className="text-slate-300 hover:text-cyan-400 transition-colors">
            Home
          </Link>

          {user && (
            <>
              <Link
                to="/map"
                className="text-slate-300 hover:text-cyan-400 transition-colors"
              >
                Map View
              </Link>

              <Link
                to="/dashboard"
                className="text-slate-300 hover:text-cyan-400 transition-colors"
              >
                Dashboard
              </Link>
            </>
          )}

          {user?.role === "admin" && (
            <Link
              to="/users"
              className="text-slate-300 hover:text-cyan-400 transition-colors"
            >
              Network Users
            </Link>
          )}

          {!user ? (
            <div className="flex items-center gap-3 ml-4 border-l border-slate-800 pl-6">
              <Link
                to="/login"
                className="text-slate-300 hover:text-cyan-400 transition-colors"
              >
                Authenticate
              </Link>

              <Link
                to="/register"
                className="bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2 rounded-xl transition-all shadow-lg hover:shadow-cyan-500/20"
              >
                Initialize
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-4 ml-4 border-l border-slate-800 pl-6">

              <div className="text-right flex flex-col justify-center">
                <span className="text-slate-200 text-xs font-bold leading-tight">
                  {user.name}
                </span>

                <span className="text-[9px] uppercase tracking-widest text-cyan-500 font-mono">
                  {user.role}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/30 px-4 py-1.5 rounded-lg text-xs transition-all"
              >
                Disconnect
              </button>

            </div>
          )}
        </div>
      </div>

      {/* MOBILE MENU */}
      <div
        className={`md:hidden absolute left-0 w-full bg-slate-900 border-b border-slate-800 shadow-2xl transition-all duration-300 ease-in-out z-10 ${
          isMobileMenuOpen
            ? "top-full opacity-100 max-h-96"
            : "top-0 opacity-0 max-h-0 pointer-events-none"
        }`}
      >
        <div className="flex flex-col px-4 py-4 space-y-4 text-sm font-semibold">

          <Link
            to="/"
            className="text-slate-300 hover:text-cyan-400 block px-2 py-1"
          >
            Home
          </Link>

          {user && (
            <>
              <Link
                to="/map"
                className="text-slate-300 hover:text-cyan-400 block px-2 py-1"
              >
                Map View
              </Link>

              <Link
                to="/dashboard"
                className="text-slate-300 hover:text-cyan-400 block px-2 py-1"
              >
                Dashboard
              </Link>
            </>
          )}

          {user?.role === "admin" && (
            <Link
              to="/users"
              className="text-slate-300 hover:text-cyan-400 block px-2 py-1"
            >
              Network Users
            </Link>
          )}

          <div className="border-t border-slate-800 pt-4 mt-2">

            {!user ? (
              <div className="flex flex-col gap-3">
                <Link
                  to="/login"
                  className="text-center text-slate-300 bg-slate-800 border border-slate-700 py-2.5 rounded-xl"
                >
                  Authenticate
                </Link>

                <Link
                  to="/register"
                  className="text-center bg-cyan-600 text-white py-2.5 rounded-xl"
                >
                  Initialize Account
                </Link>
              </div>
            ) : (
              <div className="flex justify-between items-center bg-slate-950 p-3 rounded-xl border border-slate-800">

                <div className="flex flex-col">
                  <span className="text-slate-200 text-xs font-bold">
                    {user.name}
                  </span>

                  <span className="text-[10px] uppercase tracking-widest text-cyan-500">
                    {user.role}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  className="bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg text-xs font-bold"
                >
                  Disconnect
                </button>

              </div>
            )}

          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
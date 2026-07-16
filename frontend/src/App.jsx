import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import MapView from "./pages/MapView";
import UserManagement from "./pages/UserManagement";
import NotFound from "./pages/NotFound";

import ProtectedRoute from "./routes/ProtectedRoute";

import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-slate-950 text-white">

          <Navbar />

          <div className="pt-20">

            <Routes>

              {/* PUBLIC ROUTES */}

              <Route
                path="/"
                element={<Home />}
              />

              <Route
                path="/login"
                element={<Login />}
              />

              <Route
                path="/register"
                element={<Register />}
              />

              {/* LOGGED-IN USERS */}

              <Route
                path="/map"
                element={
                  <ProtectedRoute
                    roles={["public", "authority", "admin"]}
                  >
                    <MapView />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute
                    roles={["public", "authority", "admin"]}
                  >
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              {/* ADMIN ONLY */}

              <Route
                path="/users"
                element={
                  <ProtectedRoute
                    roles={["admin"]}
                  >
                    <UserManagement />
                  </ProtectedRoute>
                }
              />

              {/* UNKNOWN ROUTES */}

              <Route
                path="*"
                element={<NotFound />}
              />

            </Routes>

          </div>

        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;


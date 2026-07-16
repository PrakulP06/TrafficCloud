import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, roles }) => {
  const { user, isLoaded } = useAuth();

  // 1. Wait for auth initialization
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        Initializing Secure Connection...
      </div>
    );
  }

  // 2. Redirect to login if not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 3. Check role authorization
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  // 4. Return the protected page
  return children;
};

export default ProtectedRoute;
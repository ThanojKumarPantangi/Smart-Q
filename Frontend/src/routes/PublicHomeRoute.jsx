import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import Home from "../pages/main/HospitalRolesLanding";
import Loader from "../components/animation/Loader.jsx";

const PublicHomeRoute = () => {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (user) {
    switch (user.role) {
      case "PATIENT":
        return <Navigate to="/patient/dashboard" replace />;
      case "DOCTOR":
        return <Navigate to="/doctor/dashboard" replace />;
      case "ADMIN":
        return <Navigate to="/admin/dashboard" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  return <Home />;
};

export default PublicHomeRoute;
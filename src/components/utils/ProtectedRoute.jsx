import { Navigate } from "react-router-dom";
import { AuthData } from "../../contexts/AuthHandler";
import Loader from "./Loader";

const ProtectedRoute = ({ children }) => {
  const { user } = AuthData();

  if (user.loading) {
    return <Loader text="Checking Authentication"/>; 
  }

  if (!user.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;

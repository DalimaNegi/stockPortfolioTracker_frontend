import { Navigate } from "react-router-dom";
import { AuthData } from "../../contexts/AuthHandler";
import Loader from "./Loader"; // Optional loading spinner

const PrivateRoute = ({ children }) => {
  const { user } = AuthData();

  if (user.loading) {
    return <Loader />; // or <p>Loading...</p>
  }

  // If user is authenticated, redirect to dashboard (protect /login, /signup, /)
  if (user.isAuthenticated) {
    return <Navigate to="/Dashboard" replace />;
  }

  return children; // Allow access to login, signup, etc.
};

export default PrivateRoute;

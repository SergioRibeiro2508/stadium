import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";

// allow: lista de scopes que podem ver a página (ex.: ["admin"])
const ProtectedRoute = ({ children, allow }) => {
  const { isValidLogin, isFetching, hasLogin, roles } = useAuth();

  useEffect(() => {
    hasLogin();
  }, [hasLogin]);

  if (isFetching) {
    return <div>Loading</div>;
  }

  if (!isValidLogin) {
    // user is not authenticated
    return <Navigate to="/" replace />;
  }

  if (allow && !allow.some((scope) => roles.includes(scope))) {
    // tem login mas não é desta área: manda para a área certa
    return <Navigate to={roles.includes("admin") ? "/admin" : "/user"} replace />;
  }

  return children;
};

export default ProtectedRoute;

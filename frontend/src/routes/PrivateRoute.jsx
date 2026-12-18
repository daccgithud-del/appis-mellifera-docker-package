import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import { selectAuthenticated, selectRole } from "./../Redux/auth/authSlice";

// Este componente recibe un array de roles permitidos y verifica si el usuario está autenticado y tiene el rol adecuado
const PrivateRoute = ({ allowedRoles }) => {
    const isAuthenticated = useSelector(selectAuthenticated);
    const userRole = useSelector(selectRole);

    if (!isAuthenticated) {
        // Si no está autenticado, redirige al login
        return <Navigate to="/auth/login" replace />;
    }

    return allowedRoles.includes(userRole) ? <Outlet /> : <Navigate to="/unauthorized" replace />;
};

export default PrivateRoute;
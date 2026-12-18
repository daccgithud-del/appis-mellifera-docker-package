import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logout, selectIsLoading, selectToken } from "../Redux/auth/authSlice";
import { isTokenValid } from "../utils/jwtUtils";
import { Route, Routes, Navigate } from "react-router-dom";
import DashboardRoutes from "./../routes/DashboardRoutes";
import PrivateRoute from "./../routes/PrivateRoute";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { addToast } from "@heroui/react";

/**
 * AdminLayout es el diseño principal del dashboard de administración,
 * Este maneja la autenticción, ruteo y renderización de los componentes del dashboard.
 *
 * @returns {JSX.Element} - The AdminLayout component.
 */
export default function AdminLayout() {
    const isLoading = useSelector(selectIsLoading);
    const token = useSelector(selectToken);
    const dispatch = useDispatch();

    useEffect(() => {
        // Verificación inicial al montar el componente
        if (token && !isTokenValid(token)) {
            setTimeout(() => {
                addToast({
                    title: "Se ha vencido la sesion",
                    description: "Por favor ingresa nuevamente.",
                    color: "danger",
                });
                dispatch(logout()); // Ejecuta el logout después de mostrar el alert
            }, 0); // Usar setTimeout para asegurar que el alert se muestre antes del logout
        }

        const interval = setInterval(() => {
            if (token && !isTokenValid(token)) {
                setTimeout(() => {
                    addToast({
                        title: "Se ha vencido la sesion",
                        description: "Por favor ingresa nuevamente.",
                        color: "danger",
                    });
                    dispatch(logout()); // Ejecuta el logout después del alert
                }, 0);
            }
        }, 1000); // Revisa cada segundo

        return () => clearInterval(interval);
    }, [token, dispatch]);

    return (
        <div className="relative min-h-[100vh] overflow-hidden">
            {isLoading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="loader">
                        <span className="loading loading-spinner loading-lg"></span>
                    </div>
                </div>
            )}
            <Sidebar />
            <div className="ml-1/5 relative float-right flex max-h-screen min-h-screen w-full flex-col divide-y overflow-y-auto bg-[#f7f7f8] lg:w-4/5">
                <Navbar />
                <section className="grow p-3">
                    <Routes>
                        {DashboardRoutes.map((ruta) => {
                            return (
                                <Route
                                    key={ruta.path}
                                    element={
                                        <PrivateRoute
                                            allowedRoles={ruta.role}
                                        />
                                    }
                                >
                                    <Route
                                        path={ruta.path}
                                        element={<ruta.component />}
                                    />
                                </Route>
                            );
                        })}
                        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                    </Routes>
                </section>
                <Footer />
            </div>
        </div>
    );
}

import ReactDOM from "react-dom/client";
import "./index.css";
import { Provider } from "react-redux";
import store from "./Redux/store";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AccessDenied } from "./views/auth/AccessDenied.jsx";
import AdminLayout from "./layouts/AdminLayout";
import AuthLayout from "./layouts/AuthLayout";
import { HeroUIProvider } from "@heroui/system";
import { ToastProvider } from "@heroui/react";
import Index from "./views/Index.jsx";

/**
 * Esta función inicializa la aplicación React y establece la configuración de enrutamiento.
 * Utiliza React DOM para representar la aplicación en el elemento raíz especificado y aplica
 * los componentes y diseños necesarios del enrutador.
 *
 * @param {Object} ReactDOM: el módulo React DOM para renderizar la aplicación.
 * @param {string} rootElementId: el ID del elemento HTML raíz donde se representará la aplicación.
 * @param {Object} Store: la tienda Redux para la gestión del estado.
 * @param {Object} BrowserRouter: el componente BrowserRouter del DOM de React Router para manejar la navegación.
 * @param {Object} Navigate: el componente Navigate del DOM de React Router para navegación programática.
 * @param {Object} Route: el componente de ruta del DOM de React Router para definir rutas.
 * @param {Object} Rutas: el componente Rutas del DOM de React Router para agrupar rutas.
 * @param {Object} AdminLayout: el componente de diseño para la sección de administración de la aplicación.
 * @param {Object} AuthLayout: el componente de diseño para la sección de autenticación de la aplicación.
 * @param {Object} Provider: el componente proveedor de React Redux para proporcionar el almacén a la aplicación.
 * @param {Object} PrivateRoute: el componente personalizado para manejar rutas privadas.
 * @param {Object} AccessDenied: el componente que se mostrará cuando se deniegue el acceso.
 */
ReactDOM.createRoot(document.getElementById("root")).render(
    <Provider store={store}>
        <HeroUIProvider>
            <ToastProvider/>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Index />} />
                    <Route path="/auth/*" element={<AuthLayout />} />
                    <Route path="/admin/*" element={<AdminLayout />} />
                    <Route
                        path="*"
                        element={<Navigate to="/auth/login" replace />}
                    />
                    <Route path="/access-denied" element={<AccessDenied />} />
                </Routes>
            </BrowserRouter>
        </HeroUIProvider>
    </Provider>,
);

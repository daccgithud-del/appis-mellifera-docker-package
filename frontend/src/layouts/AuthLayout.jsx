import { useEffect } from "react";
import { useSelector } from "react-redux";
import { selectAuthenticated, selectIsLoading } from "../Redux/auth/authSlice";
import { useLocation, useNavigate } from "react-router-dom";
import NavbarAuth from "../components/NavbarAuth";
import Login from "../views/auth/Login";
import Register from "../views/auth/Register";
import ForgotPassword from "./../views/auth/ForgotPassword";
import ReestablishPassword from "../views/auth/ReestablishPassword";
import ActivateAccount from "../views/auth/ActivateAccount";
import Footer from "../components/Footer";
import { AppisIcon } from "../assets/img";

/**
 * AuthLayout ds un componente que renderiza las vistas de autenticación (Login, Register,
 * ForgotPassword, ReestablishPassword, ActivateAccount) basado en la ruta actual.
 * Este valida si el usuario esta autenticado y si la sesion no ah expirado.
 *
 * @returns {JSX.Element} - The AuthLayout component.
 */
export default function AuthLayout() {
    const location = useLocation();
    const isLoading = useSelector(selectIsLoading);
    const authenticated = useSelector(selectAuthenticated);
    const navigate = useNavigate();

    // Obtener el último segmento de la ruta
    let [, , component, Token] = location.pathname.split("/");

    // Renderizar el componente correspondiente según el segmento de la ruta
    switch (location.pathname.split("/")[2]) {
        case "login":
            component = <Login />;
            break;
        case "register":
            component = <Register />;
            break;
        case "forgotpassword":
            component = <ForgotPassword />;
            break;
        case "reestablishpassword":
            component = <ReestablishPassword token={Token} />;
            break;
        case "activateaccount":
            component = <ActivateAccount token={Token} />;
            break;
        default:
            component = <Login />;
            break;
    }

    // Detecta si el usuario esta authenticado y logueado
    useEffect(() => {
        const token = localStorage.getItem("token");
        const refreshToken = localStorage.getItem("refreshToken");

        if (token && refreshToken && authenticated) {
            navigate("/admin/dashboard");
        }
    }, [authenticated]);

    return (
        <div className="flex flex-col min-h-[100vh] overflow-hidden bg-white">
            {isLoading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="loader">
                        <span className="loading loading-spinner loading-lg"></span>
                    </div>
                </div>
            )}
            <NavbarAuth />
            <section className="grow flex flex-col">
                <div className="center mb:pb-5 flex pb-10 sm:items-center sm:justify-center">
                    <div className="flex w-full justify-center">
                        <img
                            src={AppisIcon}
                            alt="Icono de appis"
                            className="max-w-56"
                        />
                    </div>
                </div>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 100 10"
                    width="100%"
                >
                    <polygon
                        className="fill-[#f2a70b]"
                        points="100 0, 100 10, 0 10"
                    />
                </svg>
                <div className="bg-auth-apismellifera grow flex justify-center bg-cover bg-center">
                    <div className="relative flex -translate-y-20 flex-col w-[450px] lg:-translate-y-44 mx-4 ">
                        {component}
                    </div>
                </div>
            </section>
            <Footer />
        </div>
    );
}

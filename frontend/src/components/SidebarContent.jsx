import { useSelector } from "react-redux";
import { selectRole } from "../Redux/auth/authSlice";
import { NavLink, useLocation } from "react-router-dom";
import DashboardRoutes from "../routes/DashboardRoutes";
import { AppisIconWhite } from "../assets/img";
import { DrawerFooter } from "@heroui/drawer";
import { Button } from "@heroui/react";

/**
 * Componente de contenido del Sidebar para evitar código duplicado
 */
export function SidebarContent({ onClose }) {
    const location = useLocation();
    const role = useSelector(selectRole);

    // Las subopciones (ruta.sub) van con sangría para que se lean como parte de la opción anterior
    const activeRoute = (routeName, sub) => {
        const forma = sub
            ? "my-1 ml-10 mr-2 rounded-xl px-4 py-0.5"
            : "m-2 rounded-xl px-6 py-1";
        return location.pathname.startsWith(routeName)
            ? `${forma} bg-amber-500/80 opacity-100 duration-500`
            : `${forma} bg-white/30 opacity-80 hover:bg-amber-500/80 hover:opacity-100 duration-500`;
    };

    return (
        <>
            <div className="m-0 lg:m-4">
                <img
                    src={AppisIconWhite}
                    alt="Icono de appis en blanco"
                    className="p-3 m-3"
                    loading="lazy"
                />
            </div>
            <nav className="mt-4 flex flex-col">
                <ul>
                    {DashboardRoutes.filter((ruta) => ruta.role.includes(role))
                        .filter((ruta) => !ruta.hidden)
                        .map((prop, key) => (
                            <li
                                className={activeRoute(prop.layout + prop.path, prop.sub)}
                                key={key}
                            >
                                <NavLink
                                    to={prop.layout + prop.path}
                                    className="my-2 flex items-center"
                                    onClick={onClose}
                                >
                                    <prop.icon className={prop.sub ? "mr-3 size-5" : "mr-4 size-7"} />
                                    <p className={`font-arial font-bold ${prop.sub ? "text-xs" : "text-sm"}`}>
                                        {prop.name}
                                    </p>
                                </NavLink>
                            </li>
                        ))}
                </ul>
            </nav>
            {onClose && (
                <DrawerFooter>
                    <Button
                        color="warning"
                        onPress={onClose}
                        className="font-extra"
                    >
                        Cerrar
                    </Button>
                </DrawerFooter>
            )}
        </>
    );
}

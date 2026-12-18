import { useDispatch, useSelector } from "react-redux";
import { logout, selectRole, selectUserName } from "../Redux/auth/authSlice";
import { NavLink, useLocation } from "react-router-dom";
import DashboardRoutes from "../routes/DashboardRoutes";
import { ROLE_ICONS, ROLE_LABELS_ES } from "../constans/roles";
import { Button } from "@heroui/react";
import { getUserByUsernameAsync } from "../Redux/user/userAsyncAction";
import { useEffect } from "react";
import { selectUser } from "../Redux/user/userSlice";
import { FaUserCircle } from "react-icons/fa";
import { FiLogOut } from "react-icons/fi";

import {
    Dropdown,
    DropdownTrigger,
    DropdownMenu,
    DropdownItem,
} from "@heroui/react";

/**
 * Este es el componente NavbarAuth, que muestra una barra de navegación para usuarios autenticados.
 * Incluye el nombre de la ruta donde se encuentra el usuario, contiene botones decorativos, a excepción
 * del "Log out", el cual cierra la sesion del usuario .
 *
 * @returns {JSX.Element}: la representación JSX del componente NavbarAuth.
 */
export default function Navbar() {
    const location = useLocation();
    const dispatch = useDispatch();
    const userRole = useSelector(selectRole);
    const username = useSelector(selectUserName);
    useEffect(() => {
        dispatch(getUserByUsernameAsync(username));
    }, [username]);
    const user = useSelector(selectUser);
    const RoleIcon = ROLE_ICONS[userRole];

    /* Esta función obtiene el nombre de la ruta donde se encuentra el usuario */
    const getBrandText = () => {
        for (let i = 0; i < DashboardRoutes.length; i++) {
            if (
                location.pathname.indexOf(
                    DashboardRoutes[i].layout + DashboardRoutes[i].path,
                ) !== -1
            ) {
                return DashboardRoutes[i].name;
            }
        }
        return "Brand";
    };

    return (
        <nav className="flex h-auto w-full flex-row items-center bg-[#f8f9fa] px-4 py-5 font-arial font-light">
            <p className="ml-10 mr-3 text-xl font-normal lg:ml-0">
                {getBrandText()}
            </p>
            <div className="grow" />
            {user && (
                <>
                    <div className="mr-3 hidden items-center gap-3 rounded-xl bg-yellow-100 px-4 py-2 shadow-md shadow-amber-200 transition hover:shadow-lg sm:flex">
                        <FaUserCircle className="text-3xl text-yellow-600" />
                        <div className="flex flex-col text-left">
                            <p className="text-base font-semibold text-gray-800">
                                {user.data.name}
                            </p>
                            {userRole && (
                                <div className="flex items-center gap-1 text-sm font-medium text-yellow-700">
                                    {RoleIcon && (
                                        <RoleIcon className="text-base text-yellow-600" />
                                    )}
                                    <p className="hidden sm:block">
                                        {ROLE_LABELS_ES[userRole]}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                    <Dropdown>
                        <DropdownTrigger>
                            <div className="flex items-center gap-3 rounded-xl bg-yellow-100 p-2 shadow-md  shadow-amber-200 transition hover:shadow-lg sm:hidden">
                                <FaUserCircle className="text-3xl text-yellow-600" />
                                <div className="flex flex-col text-left">
                                    <p className="text-base font-semibold text-gray-800">
                                        {user.data.name}
                                    </p>
                                    {userRole && (
                                        <div className="flex items-center gap-1 text-sm font-medium text-yellow-700">
                                            {RoleIcon && (
                                                <RoleIcon className="text-base text-yellow-600" />
                                            )}
                                            <p className="hidden sm:block">
                                                {ROLE_LABELS_ES[userRole]}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </DropdownTrigger>
                        <DropdownMenu aria-label="Static Actions">
                            <DropdownItem key="new">
                                <Button
                                    as={NavLink}
                                    to="/auth"
                                    className="m-0 w-full"
                                    onPress={() => {
                                        dispatch(logout());
                                    }}
                                    startContent={
                                        <FiLogOut className="text-base" />
                                    }
                                    variant="shadow"
                                    color="warning"
                                >
                                    Cerrar sesión
                                </Button>
                            </DropdownItem>
                        </DropdownMenu>
                    </Dropdown>
                </>
            )}
            <div className="hidden sm:block">
                <Button
                    as={NavLink}
                    to="/auth"
                    className="mr-3"
                    onPress={() => {
                        dispatch(logout());
                    }}
                    startContent={<FiLogOut className="text-base" />}
                    variant="shadow"
                    color="warning"
                >
                    Cerrar sesión
                </Button>
            </div>
        </nav>
    );
}

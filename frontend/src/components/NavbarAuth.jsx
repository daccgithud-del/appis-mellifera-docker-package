import { NavLink } from "react-router-dom";
import { appis } from "../assets/img";
import { IoPersonCircle } from "react-icons/io5";
import { RiKey2Fill } from "react-icons/ri";

/**
 * Este es el componente NavbarAuth, que muestra una barra de navegación para usuarios sin autenticarse.
 * Incluye enlaces a diferentes secciones de la aplicación, como panel de control, registro, inicio de sesión y perfil de usuario.
 *
 * @returns {JSX.Element}: la representación JSX del componente NavbarAuth.
 */
export default function NavbarAuth() {
    return (
        <header className="flex flex-row flex-nowrap items-center px-3">
            <div className="grow" />
            <nav className="mr-5">
                <ul className="flex text-black flex-row ">
                    <li className="m-2">
                        <NavLink
                            to="/auth/login"
                            className="flex flex-nowrap items-center rounded-lg p-2 transition duration-500 ease-in-out hover:bg-slate-200 hover:duration-500"
                        >
                            <RiKey2Fill className="mr-1 size-5" />
                            <p>Ingreso</p>
                        </NavLink>
                    </li>
                    <li className="m-2">
                        <NavLink
                            to="/auth/register"
                            className="flex flex-nowrap items-center rounded-lg p-2 transition duration-500 ease-in-out hover:bg-slate-200 hover:duration-500"
                        >
                            <IoPersonCircle className="mr-1 size-5" />
                            <p>Registro</p>
                        </NavLink>
                    </li>
                </ul>
            </nav>
        </header>
    );
}

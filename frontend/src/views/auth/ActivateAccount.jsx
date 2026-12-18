import { useDispatch, useSelector } from "react-redux";
import { NavLink, useNavigate } from "react-router-dom";
import {
    resetSucces,
    selectError,
    selectSucces,
} from "../../Redux/auth/authSlice";
import { useEffect } from "react";
import { ModalSucces } from "../../components/ui/ModalSucces";
import { ModalError } from "../../components/ui/ModalError";
import { activateAccountAsync } from './../../Redux/auth/authAsyncActions';

/**
 * La función `ActivateAccount` maneja la activación de una cuenta de usuario,
 * mostrando modales de éxito y error en consecuencia.
 * @returns La función  `ActivateAccount` devuelve una estructura JSX que incluye un div que contiene
 * el formulario de activación de la cuenta.
 */
export default function ActivateAccount({ token }) {
    const dispatch = useDispatch();
    const error = useSelector(selectError);
    const succes = useSelector(selectSucces);
    const navigate = useNavigate();
    
    /* Este `useEffect` hook es responsable de mostrar un modal con el mensaje de error, cuando `error` cambia su estado. */
    useEffect(() => {
        if (error) {
            document.getElementById("error").showModal();
        }
    }, [error]);

    /* Este `useEffect` hook es responsable de mostrar un modal con el mensaje de exito, cuando `succes` cambia su estado. */
    useEffect(() => {
        const modal = document.getElementById("succes");

        const closeModalHandler = () => {
            // Restablecer succes
            dispatch(resetSucces());

            navigate("/auth/login");
        };

        if (succes) {
            // Mostrar el modal
            modal.showModal();

            // Escuchar el evento 'close' del modal
            modal.addEventListener("close", closeModalHandler);
        }
    }, [succes]);

    return (
        <>
            <div className="flex flex-col rounded-lg bg-[#f7fafc] p-4 sm:p-12 text-center shadow-[0_0_50px_30px_rgba(0,0,0,0.25)]">
                <h1 className=" text-2xl font-bold text-slate-600">
                    Activar Cuenta
                </h1>
                <small className="mb-5">
                    Para activar tu cuenta debes presionar el boton
                </small>

                <button
                    className="btn mt-3 w-min self-center bg-amber-500 text-white hover:bg-amber-600"
                    onClick={() => dispatch(activateAccountAsync(token))}
                >
                    Activar
                </button>
            </div>
            {error && <ModalError id="error" error={error} />}
            {succes && (
                <ModalSucces
                    id="succes"
                    title={"Operación exitosa"}
                    message={
                        "Tu cuenta sido confirmada, ya puedes iniciar sesion"
                    }
                />
            )}
            <div className="mt-5 flex flex-row justify-between text-sm text-gray-300">
                <NavLink to="/auth/forgotpassword" className="hover:text-white">
                    ¿Olvidaste tu contraseña?
                </NavLink>
                <NavLink to="/auth/login" className="hover:text-white">
                    Acceder
                </NavLink>
            </div>
        </>
    );
}

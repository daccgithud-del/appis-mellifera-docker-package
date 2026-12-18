import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch, useSelector } from "react-redux";
import { clearError, selectError } from "../../Redux/auth/authSlice";
import { loginSchema } from "../../validation/auth/LoginSchema";
import { loginAsync } from "./../../Redux/auth/authAsyncActions";
import { ModalError } from "../../components/ui/ModalError";
import InputWithIcon from "../../components/ui/InputWithIcon";
import PasswordInputWithVisibility from "../../components/ui/PasswordInputWithVisibility";
import { IoPerson } from "react-icons/io5";

/**
 * Este es el componente Login, que maneja la autenticación de usuario.
 * Este usa React, Redux, y React Hoock Form para manejar la validacion del formulario.
 *
 * @returns {JSX.Element} - El componenet renderizado.
 */
export default function Login() {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(loginSchema),
    });
    const dispatch = useDispatch();
    const error = useSelector(selectError);

    /**
     * Maneja el envio del formulario despachando la acción loginAsync action con la información del formulario.
     *
     * @param {Object} data - informacion del usuario.
     */
    const isSubmit = (data) => {
        dispatch(loginAsync(data));
    };

    /**
     * Effect hook maneja el modal error y limpia el error.
     * Este muestra el modal si hay un error.
     */
    useEffect(() => {
        const modal = document.getElementById("error");

        if (error && modal) {
            modal.showModal(); // Mostrar el modal

            // Escuchar el evento 'close' para limpiar el error cuando se cierre el modal
            const handleClose = () => {
                dispatch(clearError()); // Limpiar el error en Redux
            };

            modal.addEventListener("close", handleClose);

            // Limpiar el listener cuando el componente se desmonta o cuando el error cambia
            return () => {
                modal.removeEventListener("close", handleClose);
            };
        }
    }, [error, dispatch]);

    return (
        <>
            <div className="flex flex-col rounded-lg bg-[#f7fafc] p-4 text-center shadow-[0_0_50px_30px_rgba(0,0,0,0.25)]">
                <h1 className="text-2xl font-bold text-slate-600">Ingresar</h1>
                <small className="mb-2 ">Ingresa con tus credenciales</small>
                <form onSubmit={handleSubmit(isSubmit)}>
                    <InputWithIcon
                        register={register}
                        name="username"
                        registerOptions={{ required: true }}
                        icon={IoPerson}
                        placeholder="Nombre de usuario"
                        errors={errors.username}
                        autoComplete="nickname"
                    />
                    <PasswordInputWithVisibility
                        register={register}
                        name="password"
                        registerOptions={{ required: true }}
                        placeholder="Contraseña"
                        errors={errors.password}
                    />
                    <button className="btn mt-3 w-min self-center bg-amber-500 text-white hover:bg-amber-600">
                        Ingresar
                    </button>
                </form>
            </div>
            {error && <ModalError id="error" error={error} />}
            <div className="mt-5 flex flex-row justify-between text-sm text-gray-300">
                <NavLink to="/auth/forgotpassword" className="hover:text-white">
                    ¿Olvidaste tu contraseña?
                </NavLink>
                <NavLink to="/auth/register" className="hover:text-white">
                    Crear nueva cuenta
                </NavLink>
            </div>
        </>
    );
}

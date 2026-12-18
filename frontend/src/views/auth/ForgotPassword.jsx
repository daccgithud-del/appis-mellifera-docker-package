import { useForm } from "react-hook-form";
import InputWithIcon from "../../components/ui/InputWithIcon";
import { IoMail, IoPerson } from "react-icons/io5";
import { yupResolver } from "@hookform/resolvers/yup";
import { NavLink, useNavigate } from "react-router-dom";
import { forgotPasswordSchema } from '../../validation/auth/ForgotPasswordSchema';
import { useDispatch, useSelector } from "react-redux";
import { resetSucces, selectError, selectSucces } from "../../Redux/auth/authSlice";
import { useEffect } from "react";
import { ModalError } from "../../components/ui/ModalError";
import { ModalSucces } from "../../components/ui/ModalSucces";
import { forgotPasswordAsync } from './../../Redux/auth/authAsyncActions';

/* Este componente funcional llamado "ForgotPassword" maneja el proceso de restablecer la contraseña de un usuario */
export default function ForgotPassword() {
    
    /* Se usa el hook `useForm` de la libreria `react-hook-form` para manejar el formulario en el componente */
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(forgotPasswordSchema),
    });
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

    /**
     * La función isSubmit envía una acción asincrónica para manejar la solicitud de contraseña olvidada.
     */
    const isSubmit = (data) => {
        dispatch(forgotPasswordAsync(data));
    };


    return (
        <>
            <div className="flex flex-col rounded-lg bg-[#f7fafc] p-4 sm:p-12  text-center shadow-[0_0_50px_30px_rgba(0,0,0,0.25)]">
                <h1 className=" text-2xl font-bold text-slate-600">Restablecer Contraseña</h1>
                <small className="mb-5">Ingresa tus credenciales</small>
                <form onSubmit={handleSubmit(isSubmit)}>
                    <InputWithIcon
                        register={register}
                        name="email"
                        registerOptions={{ required: true }}
                        icon={IoMail}
                        placeholder="Email"
                        errors={errors.email}
                    />
                    <InputWithIcon
                        register={register}
                        name="username"
                        registerOptions={{ required: true }}
                        icon={IoPerson}
                        placeholder="Nombre de usuario"
                        errors={errors.username}
                    />
                    <button className="btn mt-3 w-min self-center bg-amber-500 text-white hover:bg-amber-600">
                        Restablecer
                    </button>
                </form>
            </div>
            {error && <ModalError id="error" error={error} />}
            {succes && (
                <ModalSucces
                    id="succes"
                    title={"Operación exitosa"}
                    message={
                        "Se ha enviado un email de recuperacion al email"
                    }
                />
            )}
            <div className="mt-5 flex flex-row justify-between text-sm text-gray-300">
                <NavLink to="/auth/login" className="hover:text-white">
                    Ingresar
                </NavLink>
                <NavLink to="/auth/register" className="hover:text-white">
                    Crear nueva cuenta
                </NavLink>
            </div>
        </>
    );
}

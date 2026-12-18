import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { yupResolver } from "@hookform/resolvers/yup";
import { reestablishPasswordSchema } from '../../validation/auth/ReestablishPasswordSchema';
import { resetSucces, selectError, selectSucces } from "../../Redux/auth/authSlice";
import { reestablishPasswordAsync } from "../../Redux/auth/authAsyncActions";
import PasswordInputWithVisibility from "../../components/ui/PasswordInputWithVisibility";
import { ModalError } from "../../components/ui/ModalError";
import { ModalSucces } from "../../components/ui/ModalSucces";

/**
 * El componente `ReestablecerPassword`. Es un componente funcional que maneja el proceso de
 * restablecer una contraseña. El componente incluye entradas de formulario para ingresar una nueva
 * contraseña y confirmación de la contraseña, un botón de enviar para activar el proceso de
 *  restablecimiento de contraseña, error y modales de éxito, y enlaces de navegación para 
 * iniciar sesión o registrarse en la página.
 * @returns Se está devolviendo el componente.
 *  */
export default function ReestablishPassword({token}) {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(reestablishPasswordSchema),
    });
    const dispatch = useDispatch();
    const error = useSelector(selectError);
    const succes = useSelector(selectSucces);
    const navigate = useNavigate();
    
    useEffect(() => {
        if (error) {
            document.getElementById("error").showModal();
        }
    }, [error]);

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

    const isSubmit = (data) => {
        data.token = token;
        dispatch(reestablishPasswordAsync(data))
    };

    return (
        <>
            <div className="flex flex-col rounded-lg bg-[#f7fafc] p-4 sm:p-12 text-center shadow-[0_0_50px_30px_rgba(0,0,0,0.25)]">
                <h1 className=" text-2xl font-bold text-slate-600">Restablecer Contraseña</h1>
                <small className="mb-5">Ingresa la nueva contraseña</small>
                <form onSubmit={handleSubmit(isSubmit)}>
                    <PasswordInputWithVisibility
                        register={register}
                        name="password"
                        registerOptions={{ required: true }}
                        placeholder="Contraseña"
                        errors={errors.password}
                    />
                    <PasswordInputWithVisibility
                        register={register}
                        name="confirmpassword"
                        registerOptions={{ required: true }}
                        placeholder="Confirmar contraseña"
                        errors={errors.confirmpassword}
                    />
                    <button className="btn btn-wide mt-3 self-center bg-amber-500 text-white hover:bg-amber-600">
                        Restablecer Contraseña
                    </button>
                </form>
            </div>
            {error && <ModalError id="error" error={error} />}
            {succes && (
                <ModalSucces
                    id="succes"
                    title={"Operación exitosa"}
                    message={
                        "Se ha reestablecido la contraseña correctamente"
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

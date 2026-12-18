import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, useNavigate } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { registerSchema } from "../../validation/auth/RegisterSchema";
import { registerAsync } from "../../Redux/auth/authAsyncActions";
import {
    resetSucces,
    selectError,
    selectSucces,
} from "../../Redux/auth/authSlice";
import { ModalError } from "../../components/ui/ModalError";
import { ModalSucces } from "../../components/ui/ModalSucces";
import {
    IoEye,
    IoEyeOff,
    IoMail,
    IoPerson,
    IoPersonCircle,
    IoPersonCircleSharp,
} from "react-icons/io5";
import {
    Button,
    DatePicker,
    Form,
    Input,
    Select,
    SelectItem,
} from "@heroui/react";
import { getLocalTimeZone, today } from "@internationalized/date";

/**
 * La función `Register` en este  componente funcional que maneja el registro de usuario.
 * El componente incluye un formulario para que los usuarios ingresen sus detalles de registro, como
 * nombre, apellido, nombre de usuario, correo electrónico, fecha de nacimiento y contraseña. También incluye la validación de la
 * campos de formulario que utilizan el esquema `yup` y envía acciones para registrar un usuario de forma asincrónica.
 * @returns Se está devolviendo el componente `Register`.
 */
export default function Register() {
    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(registerSchema),
    });

    const [visibilityPassword, setVisibilityPassword] = useState(false);
    const [visibilityConfirmPassword, setVisibilityConfirmPassword] =
        useState(false);
    const [message, setMessage] = useState("");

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
    }, [succes, dispatch, navigate]);

    const isSubmit = (data) => {
        data.role === "USER"
            ? setMessage(
                  "Recuerda: Tu cuenta aún no ha sido confirmada. Por favor, verifica tu correo electrónico y sigue las instrucciones para completar el proceso de registro.",
              )
            : setMessage(
                  "Tu cuenta ha sido registrada con éxito. Un administrador revisará tu información y activará tu cuenta manualmente. Recibirás un correo cuando esté habilitada.",
              );
        dispatch(registerAsync(data));
    };

    return (
        <>
            <div className="flex flex-col rounded-lg bg-[#f7fafc] p-4 shadow-[0_0_50px_30px_rgba(0,0,0,0.25)] sm:p-12">
                <h1 className=" text-center text-2xl font-bold text-slate-600">
                    Registrarse
                </h1>
                <small className="mb-5 text-center">
                    Registrate con tus credenciales
                </small>
                <Form onSubmit={handleSubmit(isSubmit)}>
                    <Input
                        name="name"
                        label="Nombre"
                        autoComplete="first-name"
                        isInvalid={!!errors.name}
                        errorMessage={errors.name?.message}
                        endContent={
                            <IoPersonCircleSharp
                                className={`pointer-events-none flex-shrink-0 text-2xl ${
                                    errors.name
                                        ? "text-danger"
                                        : "text-default-400"
                                }`}
                            />
                        }
                        {...register("name")}
                    />
                    <Input
                        name="lastName"
                        label="Apellido"
                        autoComplete="family-name"
                        endContent={
                            <IoPersonCircle
                                className={`pointer-events-none flex-shrink-0 text-2xl ${
                                    errors.lastName
                                        ? "text-danger"
                                        : "text-default-400"
                                }`}
                            />
                        }
                        isInvalid={!!errors.lastName}
                        errorMessage={errors.lastName?.message}
                        {...register("lastName")}
                    />
                    <Input
                        name="username"
                        label="Nombre de usuario"
                        autoComplete="username"
                        endContent={
                            <IoPerson
                                className={`pointer-events-none flex-shrink-0 text-2xl ${
                                    errors.username
                                        ? "text-danger"
                                        : "text-default-400"
                                }`}
                            />
                        }
                        isInvalid={!!errors.username}
                        errorMessage={errors.username?.message}
                        {...register("username")}
                    />
                    <Input
                        name="email"
                        label="Correo electrónico"
                        type="email"
                        autoComplete="email"
                        endContent={
                            <IoMail
                                className={`pointer-events-none flex-shrink-0 text-2xl ${
                                    errors.email
                                        ? "text-danger"
                                        : "text-default-400"
                                }`}
                            />
                        }
                        isInvalid={!!errors.email}
                        errorMessage={errors.email?.message}
                        {...register("email")}
                    />
                    <Controller
                        name="birthday"
                        control={control}
                        render={({ field }) => (
                            <DatePicker
                                showMonthAndYearPickers
                                label="Fecha de nacimiento"
                                {...field}
                                maxValue={today(getLocalTimeZone())}
                                isInvalid={!!errors.birthday}
                                errorMessage={errors.birthday?.message}
                            />
                        )}
                    />
                    <Input
                        name="password"
                        label="Contraseña"
                        autoComplete="new-password"
                        className={
                            errors.password ? "text-danger" : "text-default-400"
                        }
                        type={visibilityPassword ? "text" : "password"}
                        endContent={
                            visibilityPassword ? (
                                <IoEyeOff
                                    onClick={() =>
                                        setVisibilityPassword(
                                            !visibilityPassword,
                                        )
                                    }
                                    className="flex-shrink-0 cursor-pointer text-2xl"
                                />
                            ) : (
                                <IoEye
                                    onClick={() =>
                                        setVisibilityPassword(
                                            !visibilityPassword,
                                        )
                                    }
                                    className="flex-shrink-0 cursor-pointer text-2xl"
                                />
                            )
                        }
                        isInvalid={!!errors.password}
                        errorMessage={errors.password?.message}
                        {...register("password")}
                    />
                    <Input
                        name="confirmPassword"
                        label="Confirmar contraseña"
                        autoComplete="new-password"
                        className={
                            errors.confirmpassword
                                ? "text-danger"
                                : "text-default-400"
                        }
                        type={visibilityConfirmPassword ? "text" : "password"}
                        endContent={
                            visibilityConfirmPassword ? (
                                <IoEyeOff
                                    onClick={() =>
                                        setVisibilityConfirmPassword(
                                            !visibilityConfirmPassword,
                                        )
                                    }
                                    className="flex-shrink-0 cursor-pointer text-2xl"
                                />
                            ) : (
                                <IoEye
                                    onClick={() =>
                                        setVisibilityConfirmPassword(
                                            !visibilityConfirmPassword,
                                        )
                                    }
                                    className="flex-shrink-0 cursor-pointer text-2xl"
                                />
                            )
                        }
                        isInvalid={!!errors.confirmpassword}
                        errorMessage={errors.confirmpassword?.message}
                        {...register("confirmpassword")}
                    />
                    <Select
                        label="Rol"
                        placeholder="Selecciona un rol"
                        errorMessage={errors.role?.message}
                        isInvalid={!!errors.role}
                        {...register("role")}
                    >
                        <SelectItem key="USER">Usuario</SelectItem>
                        <SelectItem key="BEEKEEPER">Apicultor</SelectItem>
                    </Select>
                    <Button
                        type="submit"
                        className="mt-3 w-min self-center bg-amber-500 text-white hover:bg-amber-600"
                    >
                        Registrarse
                    </Button>
                </Form>
            </div>
            {error && <ModalError id="error" error={error} />}
            {succes && (
                <ModalSucces
                    id="succes"
                    title={"Registro exitoso"}
                    message={message}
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

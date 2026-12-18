import * as yup from "yup";

// Esquema de validación para el reestablecer la contraseña
export const forgotPasswordSchema = yup.object().shape({
    email: yup
        .string()
        .required("El email es obligatorio")
        .email("Por favor, introduce un email válido"),
    username: yup.string().required("El nombre de usuario es obligatorio"),
});

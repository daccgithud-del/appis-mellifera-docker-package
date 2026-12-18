import * as yup from "yup";

// Esquema de validación para el ingreso al sistema
export const loginSchema = yup.object().shape({
    username: yup.string().required("El nombre de usuario es obligatorio"),
    password: yup
        .string()
        .required("La contraseña es obligatoria")
        .min(7, "La contraseña debe tener al menos 7 caracteres"),
});

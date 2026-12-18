import * as yup from "yup";

// Esquema de validación para el restablecimiento de la contraseña
export const reestablishPasswordSchema = yup.object().shape({
    password: yup
        .string()
        .required("La contraseña es obligatoria")
        .min(7, "La contraseña debe tener al menos 7 caracteres"),
    confirmpassword: yup
        .string()
        .oneOf([yup.ref("password"), null], "Las contraseñas deben coincidir")
        .required("La confirmación de la contraseña es obligatoria"),
    token: yup.string(),
});

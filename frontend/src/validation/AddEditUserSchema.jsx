import * as yup from "yup";
import { ALL_ROLES } from "../constans/roles";

// Esquema de validación para el registro de usuarios
export const AddUserSchema = yup.object().shape({
    userId: yup.string(),
    name: yup
        .string()
        .required("El nombre es obligatorio")
        .min(3, "El nombre debe tener al menos 3 caracteres"),
    lastName: yup
        .string()
        .required("El apellido es obligatorio")
        .min(3, "El apellido debe tener al menos 3 caracteres"),
    username: yup
        .string()
        .required("El nombre de usuario es obligatorio")
        .min(3, "El nombre de usuario debe tener al menos 3 caracteres"),
    email: yup
        .string()
        .required("El email es obligatorio")
        .email("Por favor, introduce un email válido"),
    password: yup
        .string()
        .required("La contraseña es obligatoria")
        .min(7, "La contraseña debe tener al menos 7 caracteres"),
    birthday: yup.string().required("La fecha de nacimiento es obligatoria"),
    role: yup
        .string()
        .required("Seleccionar un rol es obligatorio")
        .oneOf(ALL_ROLES, "Selecciona un rol válido"),
    enabled: yup.boolean(),
});

export const EditUserSchema = yup.object().shape({
    userId: yup.string(),
    name: yup
        .string()
        .required("El nombre es obligatorio")
        .min(3, "El nombre debe tener al menos 3 caracteres"),
    lastName: yup
        .string()
        .required("El apellido es obligatorio")
        .min(3, "El apellido debe tener al menos 3 caracteres"),
    username: yup
        .string()
        .required("El nombre de usuario es obligatorio")
        .min(3, "El nombre de usuario debe tener al menos 3 caracteres"),
    email: yup
        .string()
        .required("El email es obligatorio")
        .email("Por favor, introduce un email válido"),
    birthday: yup.string().required("La fecha de nacimiento es obligatoria"),
    role: yup
        .string()
        .required("Seleccionar un rol es obligatorio")
        .oneOf(ALL_ROLES, "Selecciona un rol válido"),
    enabled: yup.boolean(),
});

// Validación de token
import { jwtDecode } from "jwt-decode";

// Valida si el token esta expirado
export const isTokenValid = (token) => {
    if (!token) return false;

    try {
        const { exp } = jwtDecode(token);
        if (Date.now() >= exp * 1000){
            return false;
        }
        return true;
    } catch (error) {
        return false;
    }
}

// Extrae el nombre de usuario del token
export const tokenUsername = (token) => {
    if (!token) return null;

    try {
        const {sub} = jwtDecode(token);
        return sub;
    } catch (error) {
        return null;
    }
}

// Extrae el rol del token
export const tokenRole = (token) => {
    if (!token) return null;

    try {
        const {roles} = jwtDecode(token);
        // Accede al primer rol
        return roles && roles.length > 0 ? roles[0] : null;
    } catch (error) {
        return null;
    }
}
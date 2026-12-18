import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL;

const authApi = axios.create({
    baseURL: apiUrl,
});

export const login = async (userData) => {
    try {
        const response = await authApi.post("/auth/generate-token", userData);
        return response.data;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = "Error desconocido";
            switch (status) {
                case 400:
                    message = "Error credenciales incorrectas";
                    break;
                case 401:
                    message = "Error credenciales incorrectas";
                    break;
                case 500:
                    message = "Error credenciales incorrectas";
                    break;
                default:
                    message = "Error desconocido";
            }
            throw { code: status, message: message };
        } else {
            // Errores de red o cualquier otro tipo de error
            throw { code: "NETWORK_ERROR", message: "Error de conexión" };
        }
    }
};

export const register = async (userData) => {
    try {
        const response = await authApi.post("/session/save-user", userData);
        return response.data;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = "Error desconocido";

            switch (status) {
                case 400:
                    message = "Solicitud incorrecta";
                    break;
                case 409:
                    message = "Error el usuario ya existe";
                    break;
                case 500:
                    message = "Error en el servidor";
                    break;
                default:
                    message = "Error desconocido";
            }
            throw { code: status, message: message };
        } else {
            // Errores de red o cualquier otro tipo de error
            throw { code: "NETWORK_ERROR", message: "Error de conexión" };
        }
    }
};

export const forgotPassword = async (userData) => {
    try {
        const response = await authApi.post(
            "/session/forget-password",
            userData,
        );
        return response.data;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = "Error desconocido";

            switch (status) {
                case 400:
                    message = "Solicitud incorrecta";
                    break;
                case 423:
                    message = "Error usuario o correo incorrectos";
                    break;
                case 204:
                    message = "Error usuario o correo incorrectos";
                    break;
                case 500:
                    message = "Error en el servidor";
                    break;
                default:
                    message = "Error desconocido";
            }
            throw { code: status, message: message };
        } else {
            // Errores de red o cualquier otro tipo de error
            throw { code: "NETWORK_ERROR", message: "Error de conexión" };
        }
    }
};

export const reestablishPassword = async (userData) => {
    try {
        const response = await authApi.put(
            "/session/reestablish-password",
            userData,
        );
        return response.data;
    } catch (error) {

        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = "Error desconocido";
            switch (status) {
                case 400:
                    message = "Solicitud incorrecta";
                    break;
                case 403:
                    message = "Error al restablecer la contraseña";
                    break;
                case 409:
                    message = "Error al restablecer la contraseña";
                    break;
                case 500:
                    message =
                        "Error en el servidor, por favor vuelva a solicitar el cambio de contraseña";
                    break;
                default:
                    message = "Error desconocido";
            }
            throw { code: status, message: message };
        } else {
            // Errores de red o cualquier otro tipo de error
            throw { code: "NETWORK_ERROR", message: "Error de conexión" };
        }
    }
};

export const activateAccount = async (token) => {
    try {
        const response = await authApi.post("/account/activate-account", {
            token: token,
        });
        return response.data;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = "Error desconocido";
            switch (status) {
                case 204:
                    message = "Error al activar la cuenta";
                    break;
                case 400:
                    message = "Solicitud incorrecta";
                    break;
                case 409:
                    message = "Error al activar la cuenta";
                    break;
                case 500:
                    message = "Error en el servidor";
                    break;
                default:
                    message = "Error desconocido";
            }
            throw { code: status, message: message };
        } else {
            // Errores de red o cualquier otro tipo de error
            throw { code: "NETWORK_ERROR", message: "Error de conexión" };
        }
    }
};

export default authApi;

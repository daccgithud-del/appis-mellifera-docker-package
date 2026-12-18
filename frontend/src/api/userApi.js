import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL;

const userApi = axios.create({
    baseURL: apiUrl,
});

// Interceptor de solicitud para agregar el token
userApi.interceptors.request.use(
    (config) => {
        // Obtener el token
        const token = localStorage.getItem("token");

        if (token) {
            // Si el token existe, agregarlo al encabezado Authorization
            config.headers["Authorization"] = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        // Manejo de errores en la solicitud
        return Promise.reject(error);
    },
);

export const getUserByUsername = async (username) => {
    try {
        const response = await userApi.get(`/users/getUser/${username}`);
        return response.data;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = "Error desconocido";
            switch (status) {
                case 401:
                    message = "Error no esta autorizado";
                    break;
                case 403:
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

export const getUsers = async () => {
    try {
        const response = await userApi.get("/users/get-users");

        const fetchedUsers = response.data.data; // Aquí asignas los datos que llegan del fetch

        // Verifica si fetchedUsers es un array antes de asignarlo
        if (Array.isArray(fetchedUsers)) {
            return fetchedUsers;
        } else {
            console.error(
                "Los datos no están en el formato esperado:",
                fetchedUsers,
            );
        }
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = "Error desconocido";
            switch (status) {
                case 401:
                    message = "Error no esta autorizado";
                    break;
                case 403:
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

export const updateUser = async (updatedUser) => {
    try {
        const response = await userApi.put(
            `/users/update/${updatedUser.userId}`,
            updatedUser,
        );

        return("Usuario actualizado con éxito", response.data.message);
        
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = "Error desconocido";
            switch (status) {
                case 401:
                    message = "Error no esta autorizado";
                    break;
                case 403:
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

export const deleteUser = async (id) => {
    try {
        const response = await userApi.delete(
            `/users/delete/${id}`
        );

        return("Usuario eliminado", response.data);
        
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = "Error desconocido";
            switch (status) {
                case 401:
                    message = "Error no esta autorizado";
                    break;
                case 403:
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

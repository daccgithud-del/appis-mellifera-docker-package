import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL;

const calorimetriaApi = axios.create({
    baseURL: apiUrl,
});

// Mismo interceptor de token que usan authApi.js / sampleApi.js
calorimetriaApi.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers["Authorization"] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error),
);

/**
 * Spring reenvía los errores de FastAPI así:
 *   'Error del servicio de calorimetría: {"detail":"Muestra rechazada: ..."}'
 * Esta función saca solo el texto de "detail" para mostrárselo al usuario.
 */
const limpiarMensaje = (mensaje) => {
    if (typeof mensaje !== "string") return mensaje;
    const inicio = mensaje.indexOf("{");
    if (inicio === -1) return mensaje;
    try {
        const detalle = JSON.parse(mensaje.slice(inicio)).detail;
        return typeof detalle === "string" ? detalle : mensaje;
    } catch {
        return mensaje;
    }
};

export const evaluateCalorimetria = async (file) => {
    try {
        const formData = new FormData();
        formData.append("archivo", file); // mismo nombre que espera CalorimetriaController.java (@RequestParam("archivo"))

        const response = await calorimetriaApi.post(
            "/api/calorimetria/evaluar",
            formData,
            { headers: { "Content-Type": "multipart/form-data" } },
        );
        return response.data; // { success, data: { archivo, clase_predicha, probabilidades, variables_extraidas, advertencia } }
    } catch (error) {
        if (error.response) {
            const { status } = error.response;
            let message = limpiarMensaje(error.response.data?.error || error.response.data?.message);

            switch (status) {
                case 400:
                    message = message || "El archivo no es un export de DSC válido.";
                    break;
                case 403:
                    message = "Sesión vencida, por favor ingresa nuevamente.";
                    break;
                case 503:
                    message = "El servicio de calorimetría no está disponible en este momento.";
                    break;
                case 500:
                    message = message || "Error en el servidor.";
                    break;
                default:
                    message = message || "Error desconocido.";
            }
            throw { code: status, message };
        } else {
            throw { code: "NETWORK_ERROR", message: "Error de conexión" };
        }
    }
};

export default calorimetriaApi;

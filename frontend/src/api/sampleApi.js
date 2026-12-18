import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL;

const sampleApi = axios.create({
    baseURL: apiUrl,
});

// Interceptor de solicitud para agregar el token
sampleApi.interceptors.request.use(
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

export const createSample = async (sample) => {
    try {
        const response = await sampleApi.post("/samples/create", sample, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = error.response.data.message;

            switch (status) {
                case 400:
                    message =
                        "Solicitud incorrecta por favor revisa el archivo";
                    break;
                case 403:
                    message =
                        "Error sesion vencida por favor ingresa nuevamente";
                    break;
                case 500:
                    message = error.response.data.message;
                    break;
                default:
                    message = error.response.data.message;
            }
            throw { code: status, message: message };
        } else {
            // Errores de red o cualquier otro tipo de error
            throw { code: "NETWORK_ERROR", message: "Error de conexión" };
        }
    }
};

export const addAnalysisToSample = async (sampleId, analysis) => {
    try {
        const response = await sampleApi.post(`/samples/${sampleId}/analysis`, analysis, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    } catch (error) {
        console.log(error);
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = error.response.data.message;

            switch (status) {
                case 400:
                    message =
                        "Solicitud incorrecta por favor revisa el archivo";
                    break;
                case 403:
                    message =
                        "Error sesion vencida por favor ingresa nuevamente";
                    break;
                case 500:
                    message = error.response.data.message;
                    break;
                default:
                    message = error.response.data.message;
            }
            throw { code: status, message: message };
        } else {
            // Errores de red o cualquier otro tipo de error
            throw { code: "NETWORK_ERROR", message: "Error de conexión" };
        }
    }
};

export const getSamples = async () => {
    try {
        const response = await sampleApi.get("/samples", {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = error.response.data.message;

            switch (status) {
                case 401:
                    message =
                        "Error sesion vencida por favor ingresa nuevamente";
                    break;
                case 400:
                    message =
                        "Solicitud incorrecta por favor revisa el archivo";
                    break;
                case 403:
                    message =
                        "Error sesion vencida por favor ingresa nuevamente";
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

export const getSampleById = async (sampleId) => {
    try {
        const response = await sampleApi.get(`/samples/${sampleId}`, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = error.response.data.message;

            switch (status) {
                case 401:
                    message =
                        "Error sesion vencida por favor ingresa nuevamente";
                    break;
                case 400:
                    message =
                        "Solicitud incorrecta por favor revisa el archivo";
                    break;
                case 403:
                    message =
                        "Error sesion vencida por favor ingresa nuevamente";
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

export const getSamplesByBeekeeper = async () => {
    try {
        const response = await sampleApi.get("/samples/by-beekeeper", {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = error.response.data.message;

            switch (status) {
                case 401:
                    message =
                        "Error sesion vencida por favor ingresa nuevamente";
                    break;
                case 400:
                    message =
                        "Solicitud incorrecta por favor revisa el archivo";
                    break;
                case 403:
                    message =
                        "Error sesion vencida por favor ingresa nuevamente";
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

export const downloadFile = async (pathUrl) => {
    try {
        const response = await sampleApi
            .get(`/samples/download`, {
                params: { filePath: pathUrl },
                responseType: "blob",
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            })
            .then((response) => {
                // Obtener el nombre del archivo del encabezado 'Content-Disposition'
                const contentDisposition =
                    response.headers["content-disposition"];
                const fileName = contentDisposition
                    ? contentDisposition.split("filename=")[1].replace(/"/g, "")
                    : "file.pdf"; // Valor por defecto si no se encuentra el nombre

                // Crear un enlace en la memoria del navegador
                const href = URL.createObjectURL(response.data);

                // Crear elemento 'a' con el enlace y hacer clic para descargar
                const link = document.createElement("a");
                link.href = href;
                link.setAttribute("download", fileName);
                document.body.appendChild(link);
                link.click();

                // Limpiar el elemento 'a' y eliminar ObjectURL
                document.body.removeChild(link);
                URL.revokeObjectURL(href);
            });

        return response;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = error.response.data.message;
            switch (status) {
                case 400:
                    message =
                        "Solicitud incorrecta por favor revisa el archivo";
                    break;
                case 403:
                    message =
                        "Error al obtener el archivo, comuniquese con soporte.";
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

export const downloadSample = async (sampleName) => {
    try {
        const response = await sampleApi.get(
            `/samples/download-sample/${sampleName}`,
            {
                responseType: "blob", // importante para descargar archivos binarios
            },
        );

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `${sampleName}.zip`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = error.response.data.message;
            switch (status) {
                case 400:
                    message =
                        "Solicitud incorrecta por favor revisa el archivo";
                    break;
                case 403:
                    message =
                        "Error al obtener el archivo, comuniquese con soporte.";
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



export const deleteSample = async (id) => {
    try {
        const response = await sampleApi.delete(`/samples/${id}`);
        return response.data;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = error.response.data.message;

            switch (status) {
                case 400:
                    message = "Solicitud incorrecta";
                    break;
                case 403:
                    message =
                        "Error no tienes permisos para realizar esta acción";
                    break;
                case 500:
                    message = error.response.data.message;
                    break;
                default:
            }
            throw { code: status, message: message };
        } else {
            // Errores de red o cualquier otro tipo de error
            throw { code: "NETWORK_ERROR", message: "Error de conexión" };
        }
    }
};

export const updateSampleStatus = async (id) => {
    try {
        const response = await sampleApi.patch(`/samples/${id}/status`);
        return response.data;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = error.response.data.message;

            switch (status) {
                case 400:
                    message = "Solicitud incorrecta";
                    break;
                case 403:
                    message =
                        "Error no tienes permisos para realizar esta acción";
                    break;
                case 500:
                    message = error.response.data.message;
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

export const updateSample = async (sample) => {
    try {
        const response = await sampleApi.put(`/samples`, sample, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = error.response.data.message;

            switch (status) {
                case 400:
                    message = "Solicitud incorrecta";
                    break;
                case 403:
                    message =
                        "Error no tienes permisos para realizar esta acción";
                    break;
                case 500:
                    message = error.response.data.message;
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

export const deleteSubAnalysis = async (sampleId, subAnalysisId) => {
    try {
        const response = await sampleApi.delete(`/samples/${sampleId}/subanalysis/${subAnalysisId}`);
        return response.data;
    } catch (error) {
        if (error.response) {
            const { status } = error.response;
            let message = error.response.data.message;

            switch (status) {
                case 404:
                    message = "El subanálisis o muestra no fue encontrado.";
                    break;
                case 500:
                    message = "Error en el servidor al eliminar el subanálisis.";
                    break;
                default:
                    message = "Error desconocido al eliminar el subanálisis.";
            }

            throw { code: status, message };
        } else {
            throw { code: "NETWORK_ERROR", message: "Error de conexión" };
        }
    }
};

export const deleteInformedConsent = async (sampleId) => {
    try {
        const response = await sampleApi.delete(`/samples/${sampleId}/informed-consent`);
        return response.data;
    } catch (error) {
        if (error.response) {
            const { status } = error.response;
            let message = error.response.data.message;

            switch (status) {
                case 404:
                    message = "La muestra no fue encontrada.";
                    break;
                case 500:
                    message = "Error en el servidor al eliminar el consentimiento informado.";
                    break;
                default:
                    message = "Error desconocido al eliminar el consentimiento informado.";
            }

            throw { code: status, message };
        } else {
            throw { code: "NETWORK_ERROR", message: "Error de conexión" };
        }
    }
};

export const evaluateSample = async (file) => {
    try {
        const response = await sampleApi.post("/api/miel/evaluar", file, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = error.response.data.message;

            switch (status) {
                case 400:
                    message =
                        "Solicitud incorrecta por favor revisa el archivo";
                    break;
                case 403:
                    message =
                        "Error sesion vencida por favor ingresa nuevamente";
                    break;
                case 500:
                    message = error.response.data.message;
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

export const sendEmailToBeekeper = async (sampleId) => {
    try {
        const response = await sampleApi.post(`/samples/${sampleId}/email/send`, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = error.response.data.message;

            switch (status) {
                case 400:
                    message =
                        "Solicitud incorrecta";
                    break;
                case 403:
                    message =
                        "Error sesion vencida por favor ingresa nuevamente";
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

export const requestCorrelation = async (sampleId) => {
    try {
        const response = await sampleApi.post(`/samples/${sampleId}/request-correlation`);
        return response.data;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = error.response.data.message;

            switch (status) {
                case 400:
                    message =
                        "Solicitud incorrecta";
                    break;
                case 403:
                    message =
                        "Error sesion vencida por favor ingresa nuevamente";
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

export const uploadCorrelationReport = async (sampleId, file) => {
    try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await sampleApi.post(
            `/samples/${sampleId}/correlation`,
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            },
        );
        return response.data;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            // Errores de respuesta del servidor
            const { status } = error.response;
            let message = error.response.data.message;

            switch (status) {
                case 400:
                    message = "Solicitud incorrecta";
                    break;
                case 403:
                    message =
                        "Error sesion vencida por favor ingresa nuevamente";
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

export const evaluateSampleById = async (sampleId) => {
    try {
        const response = await sampleApi.post(
            `/api/miel/evaluar/muestra/${sampleId}`
        );
        return response.data;
    } catch (error) {
        // Manejamos el error y asignamos códigos específicos
        if (error.response) {
            const { status } = error.response;
            let message = error.response.data.message || error.response.data.error;

            switch (status) {
                case 400:
                    message = "Solicitud incorrecta, revisa la muestra";
                    break;
                case 403:
                    message = "Sesión vencida, por favor ingresa nuevamente";
                    break;
                case 404:
                    message = "La muestra no fue encontrada";
                    break;
                case 500:
                    message = error.response.data.message || "Error interno del servidor";
                    break;
                default:
                    message = "Error desconocido";
            }
            throw { code: status, message };
        } else {
            // Errores de red o cualquier otro tipo de error
            throw { code: "NETWORK_ERROR", message: "Error de conexión" };
        }
    }
};

export default sampleApi;

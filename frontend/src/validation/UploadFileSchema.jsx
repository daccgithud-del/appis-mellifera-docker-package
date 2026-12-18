import * as yup from "yup";

// Obtener el tamaño máximo del archivo desde las variables de entorno
const maxFileSize = import.meta.env.VITE_MAX_FILE_SIZE;

// Convertir el tamaño máximo de MB a bytes
const maxFileSizeMb = maxFileSize * 1024 * 1024;

// Definir los formatos de archivo soportados
const SUPPORTED_FORMATS = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
    "application/vnd.ms-excel", // .xls
    "text/plain", // .txt
    "text/csv", // .csv
];

// Esquema de validación para la carga de archivos, todos los campos son obligatorios
export const uploadFileSchema = yup.object().shape({
    // Campo de comentario, es obligatorio
    comment: yup.string().required("El comentario es requerido"),

    // Campo de consentimiento informado
    informedConsent: yup
        .mixed()
        .required("El archivo es requerido")
        // Validación del tamaño del archivo
        .test(
            "fileSize",
            "El archivo no se ha seleccionado o es demasiado grande",
            (value) => {
                if (!value || !value[0]) return false; // Si no hay archivo, retorna falso
                const size = value[0];
                if (!value) return true;
                return size.size <= maxFileSizeMb; // Compara el tamaño del archivo con el máximo permitido
            },
        )
        // Validación del tipo de archivo
        .test("fileType", "El formato del archivo no es válido", (value) => {
            if (!value || !value[0]) return false; // Si no hay archivo, retorna falso
            return value && SUPPORTED_FORMATS.includes(value[0].type); // Comprueba si el tipo está en la lista de formatos soportados
        }),
    // Campo para documentos, que es un array de objetos
    documents: yup.array().of(
        yup.object().shape({
            // Tipo de análisis, es obligatorio
            analysisType: yup
                .string()
                .required("Se debe de seleccionar el archivo a subir"),
            // Comentario, es obligatorio
            comment: yup.string().required("El comentario es requerido"),
            // Archivo, que debe ser un archivo válido
            file: yup
                .mixed()
                .required("El archivo es requerido")
                // Validación del tamaño del archivo
                .test(
                    "fileSize",
                    "El archivo no se ha seleccionado o es demasiado grande",
                    (value) => {
                        if (!value || !value[0]) return false; // Si no hay archivo, retorna falso
                        const size = value[0];
                        if (!value) return true;
                        return size.size <= maxFileSizeMb; // Compara el tamaño del archivo con el máximo permitido
                    },
                )
                // Validación del tipo de archivo
                .test(
                    "fileType",
                    "El formato del archivo no es válido",
                    (value) => {
                        if (!value || !value[0]) return false; // Si no hay archivo, retorna falso
                        return (
                            value && SUPPORTED_FORMATS.includes(value[0].type) // Comprueba si el tipo está en la lista de formatos soportados
                        );
                    },
                ),
        }),
    ),
});

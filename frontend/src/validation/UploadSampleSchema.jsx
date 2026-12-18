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

export const UploadSampleSchema = yup.object().shape({
    name: yup.string().optional(),
    comment: yup.string().optional(),
    emailBeekeeper: yup
        .string()
        .required("El email es obligatorio")
        .email("Por favor, introduce un email válido"),
    typeContainer: yup
        .string()
        .required("Debe de seleccionar el tipo de recipiente")
        .oneOf(
            ["VIDRIO", "PLASTICO"],
            "Selecciona un tipo de recipiente válido",
        ),
    dateReceipt: yup
        .date()
        .required("La fecha de recepción es obligatoria")
        .nullable()
        .max(new Date(), "La fecha no puede ser mayor a la actual"),
    dateHarvest: yup
        .date()
        .required("La fecha de cosecha es obligatoria")
        .nullable()
        .max(new Date(), "La fecha no puede ser mayor a la actual"),
    informedConsent: yup
        .mixed()
        .required("El consentimiento informado es obligatorio")
        .test(
            "fileOrPath",
            "El consentimiento informado es obligatorio",
            (value) => {
                // Permitir si es un string (ruta) o si es un archivo
                return typeof value === "string" || (value && value instanceof File);
            }
        )
        .test(
            "fileType",
            "Solo se permiten archivos PDF, TXT, CSV, XLS y XLSX",
            (value) => {
                if (value instanceof File) {
                    return SUPPORTED_FORMATS.includes(value.type);
                }
                return true;
            },
        )
        .test("fileSize", "El archivo es muy grande", (value) => {
            // Si es un archivo, validamos el tamaño
            if (value instanceof File) {
                return value.size <= maxFileSizeMb;
            }
            return true; // Si es una ruta, no validamos el tamaño
        }),
    analyses: yup
        .array()
        .of(
            yup.object().shape({
                analysesName: yup
                    .string()
                    .required("El análisis es obligatorio"),
                subAnalyses: yup
                    .array()
                    .of(
                        yup.object().shape({
                            subAnalysesName: yup
                                .string()
                                .required("El subanálisis es obligatorio"),
                            comment: yup
                                .string()
                                .optional(),
                            document: yup
                                .mixed()
                                .required("El archivo es obligatorio")
                                .test(
                                    "fileOrPath",
                                    "El consentimiento informado es obligatorio",
                                    (value) => {
                                        // Permitir si es un string (ruta) o si es un archivo
                                        return (
                                            typeof value === "string" ||
                                            (value && value instanceof File)
                                        );
                                    },
                                )
                                .test(
                                    "fileType",
                                    "Solo se permiten archivos PDF, TXT, CSV, XLS y XLSX",
                                    (value) => {
                                        if (value instanceof File) {
                                            return SUPPORTED_FORMATS.includes(
                                                value.type,
                                            );
                                        }
                                        return true;
                                    },
                                )
                                .test(
                                    "fileSize",
                                    "El archivo no debe superar los 10 MB",
                                    (value) => {
                                        // Si es un archivo, validamos el tamaño
                                        if (value instanceof File) {
                                            return value.size <= maxFileSizeMb;
                                        }
                                        return true; // Si es una ruta, no validamos el tamaño
                                    },
                                ),
                        }),
                    )
                    .min(1, "Debe agregar al menos un subanálisis"),
            }),
        )
        .min(1, "Debe agregar al menos un análisis"),
});

import * as yup from "yup";

export const uploadCorrelationReportSchema = yup.object().shape({
    correlationReport: yup
        .mixed()
        .required("El informe de correlación es obligatorio")
        .test(
            "fileType",
            "Solo se permiten archivos PDF, TXT, CSV o XLSX",
            (value) => {
                if (!value) return false;
                const allowedTypes = [
                    "application/pdf",
                    "text/plain",
                    "text/csv",
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                ];
                return allowedTypes.includes(value.type);
            },
        ),
});

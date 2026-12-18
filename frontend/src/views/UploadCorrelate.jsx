import { Button, Input, Spinner, Card } from "@heroui/react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import {
    evaluateSampleByIdAsync,
    uploadCorrelationReportAsync,
} from "../Redux/sample/sampleAsyncActions";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { uploadCorrelationReportSchema } from "./../validation/UploadCorrelationReportSchema";
import { useEffect, useState } from "react";
import { selectIsLoading } from "../Redux/sample/sampleSlice";

export default function UploadCorrelate() {
    const { id } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const isLoading = useSelector(selectIsLoading);

    // Estado local para la respuesta del modelo
    const [evaluationData, setEvaluationData] = useState(null);

    const { control, handleSubmit } = useForm({
        resolver: yupResolver(uploadCorrelationReportSchema),
    });

    useEffect(() => {
        const fetchEvaluation = async () => {
            try {
                const response = await dispatch(
                    evaluateSampleByIdAsync(id),
                ).unwrap();
                setEvaluationData(response.data); // Guardamos directamente los datos del endpoint
            } catch (error) {
                console.error("Error evaluando la muestra:", error);
            }
        };

        fetchEvaluation();
    }, [dispatch, id]);

    const onSubmit = async (data) => {
        try {
            await dispatch(
                uploadCorrelationReportAsync({
                    sampleId: id,
                    file: data.correlationReport,
                }),
            ).unwrap();

            navigate("/admin/table");
        } catch (error) {
            console.error("Error al subir el informe de correlación:", error);
        }
    };

    return (
        <div className="p-6">
            <h1 className="mb-6 text-2xl font-bold">
                Correlacionando Muestra {id}
            </h1>

            <div className="flex flex-col gap-6 md:flex-row">
                {/* Lado izquierdo: Evaluación del modelo */}
                <div className="md:basis-1/2">
                    {isLoading ? (
                        <div className="flex h-40 items-center justify-center">
                            <Spinner label="Cargando ..." />
                        </div>
                    ) : evaluationData ? (
                        <Card className="space-y-4 bg-white p-4 shadow-lg">
                            <h2 className="text-xl font-semibold">
                                Resultado del Modelo
                            </h2>

                            <p className="text-lg font-medium text-green-600">
                                {evaluationData.resultadoModeloTexto}
                            </p>

                            <div>
                                <h3 className="mb-2 font-semibold">
                                    Parámetros considerados:
                                </h3>
                                <div className="grid grid-cols-2 gap-2">
                                    {Object.entries(
                                        evaluationData.parametrosModelo,
                                    ).map(([key, value]) => {
                                        // Mapa de unidades por parámetro
                                        const unidades = {
                                            humedad: "% H",
                                            ir: "°Brix",
                                            color: "mm Pfund",
                                            ph: "pH",
                                            cenizas: "%",
                                            conductividad: "µS/cm",
                                        };

                                        // Obtenemos la unidad correspondiente o vacío si no está definida
                                        const unidad =
                                            unidades[key.toLowerCase()] || "";

                                        return (
                                            <div
                                                key={key}
                                                className="flex justify-between rounded border bg-gray-50 p-2"
                                            >
                                                <span className="capitalize text-gray-600">
                                                    {key}
                                                </span>
                                                <span className="font-medium">
                                                    {value} {unidad}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <p className="font-semibold">
                                    Evaluación Detallada:
                                </p>
                                <p className="text-gray-700">
                                    {evaluationData.evaluacionDetallada}
                                </p>
                            </div>

                            <div>
                                <p className="font-semibold">
                                    Tipo de archivo procesado:
                                </p>
                                <p className="text-gray-700">
                                    {evaluationData.tipoArchivoProcesado}
                                </p>
                            </div>
                        </Card>
                    ) : (
                        <p>Aún no se ha evaluado la muestra.</p>
                    )}
                </div>

                {/* Lado derecho: Subir informe */}
                <div className="flex flex-col gap-5 md:basis-1/2">
                    <Controller
                        name="correlationReport"
                        control={control}
                        render={({ field: { onChange }, fieldState }) => (
                            <Input
                                type="file"
                                label="Informe de Correlación"
                                isRequired
                                accept=".pdf,.txt,.csv,.xlsx"
                                onChange={(e) => onChange(e.target.files[0])}
                                isInvalid={!!fieldState.error}
                                errorMessage={fieldState.error?.message}
                            />
                        )}
                    />

                    <Button
                        color="warning"
                        type="button"
                        className="w-fit font-semibold"
                        onPress={handleSubmit(onSubmit)}
                    >
                        Cargar correlación
                    </Button>
                </div>
            </div>
        </div>
    );
}

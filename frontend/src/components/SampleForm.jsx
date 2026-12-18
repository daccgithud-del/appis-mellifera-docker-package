import { useEffect, useState } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { UploadSampleSchema } from "../validation/UploadSampleSchema";
import {
    Button,
    Form,
    Input,
    Textarea,
    Card,
    CardBody,
    CardFooter,
    CardHeader,
    Select,
    SelectItem,
    addToast,
    DatePicker,
} from "@heroui/react";
import { useDispatch, useSelector } from "react-redux";
import {
    MdDelete,
    MdDriveFolderUpload,
    MdOutlineClose,
    MdOutlineFileCopy,
    MdUploadFile,
} from "react-icons/md";
import {
    createSampleAsync,
    updateSampleAsync,
} from "../Redux/sample/sampleAsyncActions";
import {
    fromDate,
    getLocalTimeZone,
    parseDate,
    today,
} from "@internationalized/date";
import { IoMail } from "react-icons/io5";
import { TbNumber123 } from "react-icons/tb";
import {
    clearSelectedSample,
    selectIsLoading,
    selectSample,
} from "../Redux/sample/sampleSlice";
import { BiLoader } from "react-icons/bi";
import { Spinner } from "@nextui-org/react";

const analysisOptions = {
    "Análisis fisicoquímicos": ["Análisis fisicoquímico", "Análisis térmico"],
    "Actividad biológica": [
        "Actividad antioxidante medida en Trolox",
        "Actividad antioxidante DPPH",
        "Actividad antioxidante medida por ORAC",
        "Actividad antimicrobiana E. Coli",
        "Actividad antimicrobiana C. albicans",
        "Actividad antimicrobiana S. aureus",
    ],
    "Análisis cromatográficos": [
        "GC-MECD",
        "HPLC Azúcares",
        "HPLC Plaguicidas",
    ],
    "Análisis de Espectroscopia": ["RAMAN", "IR-ATR", "RAMAN PORTÁTIL"],
    "Huella de origen": ["Huella de origen"],
};

// Valores por defecto para el formulario
const defaultValues = {
    name: "",
    comment: "",
    emailBeekeeper: "",
    typeContainer: null,
    dateReceipt: null,
    dateHarvest: null,
    informedConsent: null,
    analyses: [
        {
            analysesName: "",
            subAnalyses: [
                {
                    subAnalysesName: "",
                    comment: "",
                    document: null,
                },
            ],
        },
    ],
};

export default function SampleForm() {
    // Configuración de React Hook Form con validación Yup
    const {
        register,
        control,
        watch,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(UploadSampleSchema),
        defaultValues,
    });
    const isLoading = useSelector(selectIsLoading);
    const initialData = useSelector(selectSample);

    const [resetKey, setResetKey] = useState(0);

    const dispatch = useDispatch();

    // useFieldArray para manejar arrays de campos para análisis
    const { fields, append, remove } = useFieldArray({
        control,
        name: "analyses",
    });

    useEffect(() => {
        if (initialData) {
            // Extraer el número del nombre (e.g., "Muestra-001" => "001")
            const sampleNumber = initialData.name.replace("Muestra-", "");

            // Ajustar el objeto inicial
            const adjustedData = {
                ...initialData,
                name: sampleNumber,
                dateReceipt: parseDate(initialData.dateReceipt.split("T")[0]),
                dateHarvest: parseDate(initialData.dateHarvest.split("T")[0]),
                informedConsent: initialData.informedConsent
                    ? initialData.informedConsent.route
                    : null,
                analyses: initialData.analyses.map((analysis) => ({
                    ...analysis,
                    subAnalyses: analysis.subAnalyses.map((subAnalysis) => ({
                        ...subAnalysis,
                        document: subAnalysis.document
                            ? subAnalysis.document.route
                            : null, // Solo asignamos la ruta del documento
                    })),
                })),
            };

            // Ajustar fields de useFieldArray
            // Primero, limpiamos los campos existentes
            remove();

            // Finalmente, establecemos valores en el formulario
            reset(adjustedData);
        }
    }, [initialData]);

    // Observar valores actuales para lógica condicional
    const watchedFields = watch();

    const compareObjects = (obj1, obj2) => {
        // Si ambos son estrictamente iguales, no es necesario comparar más
        if (obj1 === obj2) return true;

        // Si uno es nulo y el otro no, son diferentes
        if (obj1 === null || obj2 === null) return false;

        // Si no son objetos, compara directamente
        if (typeof obj1 !== "object" || typeof obj2 !== "object") {
            return obj1 === obj2;
        }

        // Si ambos son objetos, se compara cada propiedad
        const keys1 = Object.keys(obj1);
        const keys2 = Object.keys(obj2);

        // Si no tienen el mismo número de propiedades, son diferentes
        if (keys1.length !== keys2.length) return false;

        // Compara cada clave
        for (let key of keys1) {
            // Si las claves no están en ambos objetos, son diferentes
            if (!keys2.includes(key)) return false;

            // Llamada recursiva para comparar propiedades anidadas
            if (!compareObjects(obj1[key], obj2[key])) {
                return false;
            }
        }

        return true;
    };

    const onSubmit = async (data) => {
        if (initialData) {
            const currentData = {
                ...data,
                name: `Muestra-${String(data.name).padStart(3, "0")}`, // Ajuste para comparar con inicial
                informedConsent: initialData?.informedConsent?.route
                    ? initialData.informedConsent
                    : data.informedConsent,
                dateReceipt: data.dateReceipt
                    .toISOString()
                    .replace("Z", "+00:00"),
                dateHarvest: data.dateHarvest
                    .toISOString()
                    .replace("Z", "+00:00"),
                analyses: data.analyses.map((analysis, analysisIndex) => ({
                    ...analysis,
                    subAnalyses: analysis.subAnalyses.map(
                        (subAnalysis, subAnalysisIndex) => {
                            // Obtener el valor original del initialData
                            const initialDocument =
                                initialData.analyses[analysisIndex]
                                    ?.subAnalyses[subAnalysisIndex]?.document;
                            // Si document es igual a la ruta original, se asigna el valor original
                            return {
                                ...subAnalysis,
                                document:
                                    subAnalysis.document ===
                                    initialDocument?.route
                                        ? initialDocument // Asignar objeto completo
                                        : subAnalysis.document, // Mantener el valor actual
                            };
                        },
                    ),
                })),
            };

            // Comparar valores
            if (!compareObjects(currentData, initialData)) {
                const formData = new FormData();
                formData.append("id", initialData.id);

                if (currentData.name && currentData.name !== initialData.name) {
                    formData.append("name", data.name);
                }
                if (
                    currentData.comment &&
                    currentData.comment !== initialData.comment
                ) {
                    formData.append("comment", data.comment);
                }
                if (
                    currentData.emailBeekeeper &&
                    currentData.emailBeekeeper !== initialData.emailBeekeeper
                ) {
                    formData.append("emailBeekeeper", data.emailBeekeeper);
                }
                if (
                    currentData.typeContainer &&
                    currentData.typeContainer !== initialData.typeContainer
                ) {
                    formData.append("typeContainer", data.typeContainer);
                }
                if (
                    currentData.dateReceipt &&
                    currentData.dateReceipt !== initialData.dateReceipt
                ) {
                    formData.append("dateReceipt", data.dateReceipt);
                }
                if (
                    currentData.dateHarvest &&
                    currentData.dateHarvest !== initialData.dateHarvest
                ) {
                    formData.append("dateHarvest", data.dateHarvest);
                }
                if (
                    currentData.informedConsent &&
                    currentData.informedConsent !== initialData.informedConsent
                ) {
                    formData.append("informedConsent", data.informedConsent);
                }

                // Agregar análisis y subanálisis correctamente
                currentData.analyses.forEach((analysis, index) => {
                    // Enviar ID del análisis si existe
                    if (analysis.id) {
                        formData.append(`analyses[${index}].id`, analysis.id);
                    }
                    analysis.subAnalyses.forEach((subAnalysis, subIndex) => {
                        // Enviar ID del subanálisis si existe
                        if (subAnalysis.id) {
                            formData.append(
                                `analyses[${index}].subAnalyses[${subIndex}].id`,
                                subAnalysis.id,
                            );
                        }

                        // Si hay un cambio en el comentario, tipo de subanálisis o documento, se debe enviar el nombre del análisis y subanálisis
                        if (
                            subAnalysis.comment !==
                                initialData.analyses[index]?.subAnalyses[
                                    subIndex
                                ]?.comment ||
                            subAnalysis.subAnalysesName !==
                                initialData.analyses[index]?.subAnalyses[
                                    subIndex
                                ]?.subAnalysesName ||
                            subAnalysis.document !==
                                initialData.analyses[index]?.subAnalyses[
                                    subIndex
                                ]?.document
                        ) {
                            // Agregar el nombre del análisis y del subanálisis
                            formData.append(
                                `analyses[${index}].analysesName`,
                                analysis.analysesName,
                            );
                            formData.append(
                                `analyses[${index}].subAnalyses[${subIndex}].subAnalysesName`,
                                subAnalysis.subAnalysesName,
                            );
                        }
                        // Comparar el documento del tipo de análisis
                        if (
                            subAnalysis.comment !==
                            initialData.analyses[index]?.subAnalyses[subIndex]
                                ?.comment
                        ) {
                            formData.append(
                                `analyses[${index}].subAnalyses[${subIndex}].comment`,
                                subAnalysis.comment,
                            );
                        }
                        // Comparar el documento del tipo de análisis
                        if (
                            subAnalysis.document !==
                            initialData.analyses[index]?.subAnalyses[subIndex]
                                ?.document
                        ) {
                            formData.append(
                                `analyses[${index}].subAnalyses[${subIndex}].document`,
                                subAnalysis.document,
                            );
                        }
                    });
                });

                dispatch(updateSampleAsync(formData)).then((action) => {
                    if (action.meta.requestStatus === "fulfilled") {
                        handleClear();
                    }
                });
            } else {
                addToast({
                    title: "Información",
                    description: "No se han detectado cambios.",
                    color: "primary",
                });
            }
        } else {
            const formData = new FormData();

            // Agregar campos simples
            formData.append("name", data.name);
            formData.append("emailBeekeeper", data.emailBeekeeper);
            formData.append("typeContainer", data.typeContainer);
            formData.append("dateReceipt", data.dateReceipt);
            formData.append("dateHarvest", data.dateHarvest);
            formData.append("comment", data.comment);
            formData.append("informedConsent", data.informedConsent); // Archivo de consentimiento informado

            // Agregar análisis y subanálisis correctamente
            data.analyses.forEach((analysis, index) => {
                formData.append(
                    `analyses[${index}].analysesName`,
                    analysis.analysesName,
                );

                analysis.subAnalyses.forEach((subAnalysis, subIndex) => {
                    formData.append(
                        `analyses[${index}].subAnalyses[${subIndex}].subAnalysesName`,
                        subAnalysis.subAnalysesName,
                    );
                    formData.append(
                        `analyses[${index}].subAnalyses[${subIndex}].comment`,
                        subAnalysis.comment,
                    );
                    formData.append(
                        `analyses[${index}].subAnalyses[${subIndex}].document`,
                        subAnalysis.document,
                    );
                });
            });

            dispatch(createSampleAsync(formData))
                .then((action) => {
                    if (action.meta.requestStatus === "fulfilled") {
                        handleClear();
                    }
                })
                .catch((error) => {
                    console.error("Error al crear la muestra:", error);
                });
        }
    };

    // Función para manejar la adición de un subanálisis
    const handleAddsubAnalysesName = (analysisIndex) => {
        const newsubAnalysesName = {
            subAnalysesName: "",
            comment: "",
            document: null,
        };

        // Get current subAnalyses array
        const currentSubAnalyses =
            watchedFields.analyses[analysisIndex].subAnalyses || [];

        // Use setValue to update the subAnalyses array
        setValue(`analyses.${analysisIndex}.subAnalyses`, [
            ...currentSubAnalyses,
            newsubAnalysesName,
        ]);
    };

    // Función para manejar la eliminación de un subanálisis
    const handleRemovesubAnalysesName = (
        analysisIndex,
        subAnalysesNameIndex,
    ) => {
        const currentSubAnalyses = [
            ...watchedFields.analyses[analysisIndex].subAnalyses,
        ];
        currentSubAnalyses.splice(subAnalysesNameIndex, 1);

        // Use setValue to update the subAnalyses array
        setValue(`analyses.${analysisIndex}.subAnalyses`, currentSubAnalyses);
    };

    // Función para obtener los análisis principales que ya están en uso
    const getUsedAnalyses = (currentIndex) => {
        const usedAnalyses = [];

        watchedFields.analyses.forEach((analysis, analysisIndex) => {
            // No incluir el análisis actual que se está editando
            if (analysisIndex !== currentIndex) {
                if (analysis.analysesName) {
                    usedAnalyses.push(analysis.analysesName);
                }
            }
        });

        return usedAnalyses;
    };

    // Función para obtener los subanálisis que ya están en uso
    const getUsedSubAnalyses = (
        analysisType,
        currentIndex,
        currentSubIndex = -1,
    ) => {
        const usedSubAnalyses = [];

        watchedFields.analyses.forEach((analysis, analysisIndex) => {
            if (analysis.analysesName === analysisType) {
                analysis.subAnalyses.forEach((subAnalysis, subIndex) => {
                    // No incluir el subanálisis actual que se está editando
                    if (
                        analysisIndex !== currentIndex ||
                        (currentSubIndex !== -1 && subIndex !== currentSubIndex)
                    ) {
                        if (subAnalysis.subAnalysesName) {
                            usedSubAnalyses.push(subAnalysis.subAnalysesName);
                        }
                    }
                });
            }
        });

        return usedSubAnalyses;
    };

    const handleClear = async () => {
        // Limpiamos el sample seleccionado del Redux store
        dispatch(clearSelectedSample());

        // Eliminamos todos los campos de análisis
        remove();

        // Reseteamos el formulario a sus valores por defecto
        reset(defaultValues);

        // Cambiamos el resetKey para forzar la re-renderización completa del componente
        setResetKey((prevKey) => prevKey + 1);

        // Notificamos al usuario
        addToast({
            title: "Éxito",
            description: "El formulario ha sido limpiado correctamente.",
            promise: new Promise((resolve) => setTimeout(resolve, 3000)),
            color: "success",
        });
    };

    return (
        <Form
            key={resetKey}
            onSubmit={handleSubmit(onSubmit)}
            className="w-full flex-col gap-0"
        >
            <Card className="w-full">
                {!initialData && (
                    <CardHeader>
                        <h2 className="text-2xl font-semibold">
                            Crear Muestra
                        </h2>
                    </CardHeader>
                )}
                <CardBody>
                    <div className="flex flex-row flex-wrap gap-2 sm:flex-nowrap">
                        <Input
                            type="number"
                            label="Numero de muestra"
                            className="mb-2 max-w-52"
                            min={0}
                            endContent={
                                <TbNumber123 className="pointer-events-none flex-shrink-0 text-2xl text-default-400" />
                            }
                            {...register("name")}
                        />
                        <Input
                            type="email"
                            label="Correo del apicultor"
                            className="mb-2"
                            isInvalid={!!errors.emailBeekeeper}
                            errorMessage={errors.emailBeekeeper?.message}
                            endContent={
                                <IoMail
                                    className={`pointer-events-none flex-shrink-0 text-2xl ${
                                        errors.emailBeekeeper
                                            ? "text-danger"
                                            : "text-default-400"
                                    }`}
                                />
                            }
                            {...register("emailBeekeeper")}
                        />
                    </div>
                    <div className="mb-2 flex flex-col gap-2 sm:flex-row">
                        <Select
                            label="Tipo de recipiente"
                            placeholder="Seleccione el tipo de recipiente"
                            isInvalid={!!errors.typeContainer}
                            errorMessage={errors.typeContainer?.message}
                            {...register("typeContainer")}
                        >
                            <SelectItem key="VIDRIO">Vidrio</SelectItem>
                            <SelectItem key="PLASTICO">Plastico</SelectItem>
                        </Select>
                        <Controller
                            name="dateReceipt"
                            control={control}
                            render={({ field }) => (
                                <DatePicker
                                    showMonthAndYearPickers
                                    label="Fecha de recepción"
                                    {...field}
                                    maxValue={today(getLocalTimeZone())}
                                    isInvalid={!!errors.dateReceipt}
                                    errorMessage={errors.dateReceipt?.message}
                                />
                            )}
                        />
                        <Controller
                            name="dateHarvest"
                            control={control}
                            render={({ field }) => (
                                <DatePicker
                                    showMonthAndYearPickers
                                    label="Fecha de cosecha"
                                    {...field}
                                    maxValue={today(getLocalTimeZone())}
                                    isInvalid={!!errors.dateHarvest}
                                    errorMessage={errors.dateHarvest?.message}
                                />
                            )}
                        />
                    </div>
                    <Textarea
                        label="Comentario de la muestra"
                        isInvalid={errors.comment && true}
                        errorMessage={errors.comment?.message}
                        {...register("comment")}
                    />
                    <div className="my-2 w-full">
                        <Controller
                            name="informedConsent"
                            control={control}
                            render={({
                                field: { onChange, value, ...rest },
                            }) => (
                                <>
                                    <Input
                                        type="file"
                                        label="Consentimiento Informado"
                                        isRequired={!initialData}
                                        accept=".pdf,.txt,.csv,.xlsx"
                                        onChange={(e) =>
                                            onChange(e.target.files[0])
                                        }
                                        isInvalid={
                                            errors.informedConsent && true
                                        }
                                        errorMessage={
                                            errors.informedConsent?.message
                                        }
                                        {...rest}
                                    />
                                </>
                            )}
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {fields.map((field, index) => {
                            const selectedanalysesName = watch(
                                `analyses.${index}.analysesName`,
                            );
                            const availableSubAnalyses = selectedanalysesName
                                ? analysisOptions[selectedanalysesName] || []
                                : [];

                            // Acceder directamente a los subanálisis desde watch en vez de usar useFieldArray
                            const subAnalyses =
                                watch(`analyses.${index}.subAnalyses`) || [];

                            const usedAnalyses = getUsedAnalyses(index);

                            return (
                                <div
                                    key={field.id}
                                    className="mb-4 w-full rounded border p-4 "
                                >
                                    <div className="mb-4">
                                        <label className="mb-2 block">
                                            Análisis
                                        </label>
                                        <Controller
                                            name={`analyses.${index}.analysesName`}
                                            control={control}
                                            render={({
                                                field: { onChange, value },
                                            }) => (
                                                <>
                                                    <Select
                                                        selectedKeys={
                                                            value ? [value] : []
                                                        }
                                                        onSelectionChange={(
                                                            keys,
                                                        ) => {
                                                            const selectedValue =
                                                                Array.from(
                                                                    keys,
                                                                )[0];
                                                            onChange(
                                                                selectedValue,
                                                            );
                                                        }}
                                                        label="Seleccionar análisis"
                                                        aria-label="Seleccionar análisis"
                                                        isRequired
                                                        isInvalid={
                                                            errors.analyses?.[
                                                                index
                                                            ]?.analysesName &&
                                                            true
                                                        }
                                                        errorMessage={
                                                            errors.analyses?.[
                                                                index
                                                            ]?.analysesName
                                                                ?.message
                                                        }
                                                        disabledKeys={
                                                            usedAnalyses
                                                        }
                                                    >
                                                        {Object.keys(
                                                            analysisOptions,
                                                        ).map((type) => (
                                                            <SelectItem
                                                                key={type}
                                                                value={type}
                                                            >
                                                                {type}
                                                            </SelectItem>
                                                        ))}
                                                    </Select>
                                                </>
                                            )}
                                        />
                                    </div>

                                    {selectedanalysesName && (
                                        <>
                                            {subAnalyses.map(
                                                (subField, subIndex) => (
                                                    <div
                                                        key={`${field.id}-sub-${subIndex}`}
                                                    >
                                                        <label className="my-2 block">
                                                            Tipo de análisis
                                                        </label>
                                                        <Controller
                                                            name={`analyses.${index}.subAnalyses.${subIndex}.subAnalysesName`}
                                                            control={control}
                                                            render={({
                                                                field: {
                                                                    onChange,
                                                                    value,
                                                                },
                                                            }) => {
                                                                const usedSubAnalyses =
                                                                    getUsedSubAnalyses(
                                                                        selectedanalysesName,
                                                                        index,
                                                                        subIndex,
                                                                    );

                                                                return (
                                                                    <>
                                                                        <Select
                                                                            selectedKeys={
                                                                                value
                                                                                    ? [
                                                                                          value,
                                                                                      ]
                                                                                    : []
                                                                            }
                                                                            onSelectionChange={(
                                                                                keys,
                                                                            ) => {
                                                                                const selectedValue =
                                                                                    Array.from(
                                                                                        keys,
                                                                                    )[0];
                                                                                onChange(
                                                                                    selectedValue,
                                                                                );
                                                                            }}
                                                                            label="Seleccionar tipo de análisis"
                                                                            aria-label="Seleccionar tipo de análisis"
                                                                            isRequired
                                                                            isInvalid={
                                                                                errors
                                                                                    .analyses?.[
                                                                                    index
                                                                                ]
                                                                                    ?.subAnalyses?.[
                                                                                    subIndex
                                                                                ]
                                                                                    ?.subAnalysesName &&
                                                                                true
                                                                            }
                                                                            errorMessage={
                                                                                errors
                                                                                    .analyses?.[
                                                                                    index
                                                                                ]
                                                                                    ?.subAnalyses?.[
                                                                                    subIndex
                                                                                ]
                                                                                    ?.subAnalysesName
                                                                                    ?.message
                                                                            }
                                                                            disabledKeys={
                                                                                usedSubAnalyses
                                                                            }
                                                                        >
                                                                            {availableSubAnalyses.map(
                                                                                (
                                                                                    subType,
                                                                                ) => (
                                                                                    <SelectItem
                                                                                        key={
                                                                                            subType
                                                                                        }
                                                                                        value={
                                                                                            subType
                                                                                        }
                                                                                    >
                                                                                        {
                                                                                            subType
                                                                                        }
                                                                                    </SelectItem>
                                                                                ),
                                                                            )}
                                                                        </Select>
                                                                    </>
                                                                );
                                                            }}
                                                        />
                                                        <Controller
                                                            name={`analyses.${index}.subAnalyses.${subIndex}.document`}
                                                            control={control}
                                                            render={({
                                                                field: {
                                                                    onChange,
                                                                    value,
                                                                    ...rest
                                                                },
                                                            }) => (
                                                                <>
                                                                    <Input
                                                                        label="Selecciona el archivo del tipo de análisis"
                                                                        type="file"
                                                                        isRequired={
                                                                            !initialData
                                                                        }
                                                                        accept=".pdf,.txt,.csv,.xlsx"
                                                                        className="my-2"
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            onChange(
                                                                                e
                                                                                    .target
                                                                                    .files[0],
                                                                            )
                                                                        }
                                                                        {...rest}
                                                                        isInvalid={
                                                                            errors
                                                                                .analyses?.[
                                                                                index
                                                                            ]
                                                                                ?.subAnalyses?.[
                                                                                subIndex
                                                                            ]
                                                                                ?.document &&
                                                                            true
                                                                        }
                                                                        errorMessage={
                                                                            errors
                                                                                .analyses?.[
                                                                                index
                                                                            ]
                                                                                ?.subAnalyses?.[
                                                                                subIndex
                                                                            ]
                                                                                ?.document
                                                                                ?.message
                                                                        }
                                                                    />
                                                                </>
                                                            )}
                                                        />
                                                        <Controller
                                                            name={`analyses.${index}.subAnalyses.${subIndex}.comment`}
                                                            control={control}
                                                            render={({
                                                                field,
                                                            }) => (
                                                                <Textarea
                                                                    label="Comentario del tipo de análisis"
                                                                    className="my-2"
                                                                    {...field}
                                                                />
                                                            )}
                                                        />
                                                        {subIndex > 0 && (
                                                            <Button
                                                                className="mt-2 w-fit bg-red-600 text-white"
                                                                onPress={() =>
                                                                    handleRemovesubAnalysesName(
                                                                        index,
                                                                        subIndex,
                                                                    )
                                                                }
                                                                startContent={
                                                                    <MdDelete
                                                                        size={
                                                                            25
                                                                        }
                                                                    />
                                                                }
                                                            >
                                                                Eliminar tipo de
                                                                análisis
                                                            </Button>
                                                        )}
                                                    </div>
                                                ),
                                            )}

                                            {selectedanalysesName &&
                                                subAnalyses.length <
                                                    availableSubAnalyses.length && (
                                                    <Button
                                                        className="mr-4 mt-4 w-fit bg-amber-400"
                                                        onPress={() =>
                                                            handleAddsubAnalysesName(
                                                                index,
                                                            )
                                                        }
                                                        startContent={
                                                            <MdOutlineFileCopy
                                                                size={25}
                                                            />
                                                        }
                                                    >
                                                        Añadir tipo de análisis
                                                    </Button>
                                                )}
                                        </>
                                    )}

                                    {index > 0 && (
                                        <Button
                                            className="mt-4 w-fit bg-red-600 text-white"
                                            onPress={() => remove(index)}
                                            startContent={
                                                <MdDelete size={25} />
                                            }
                                        >
                                            Eliminar análisis
                                        </Button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    {watchedFields.analyses.length <
                        Object.keys(analysisOptions).length && (
                        <Button
                            onPress={() =>
                                append({
                                    analysesName: "",
                                    subAnalyses: [
                                        {
                                            subAnalysesName: "",
                                            comment: "",
                                            document: null,
                                        },
                                    ],
                                })
                            }
                            className="w-fit bg-amber-400"
                            startContent={<MdUploadFile size={25} />}
                        >
                            Agregar Análisis
                        </Button>
                    )}
                </CardBody>
                <CardFooter>
                    <Button
                        className="w-full bg-amber-400"
                        type="submit"
                        startContent={
                            !isLoading && <MdDriveFolderUpload size={25} />
                        }
                        isLoading={isLoading}
                        isDisabled={isLoading}
                        spinner={<Spinner color="current" />}
                    >
                        {isLoading
                            ? " Cargando ..."
                            : initialData
                              ? "Editar muestra"
                              : "Crear muestra"}
                    </Button>
                    {initialData && (
                        <Button
                            className="mx-4 bg-red-500 text-white"
                            startContent={<MdOutlineClose size={50} />}
                            onPress={handleClear}
                        >
                            Cancelar
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </Form>
    );
}

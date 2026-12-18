import { Button, Input, Select, SelectItem, Textarea } from "@heroui/react";
import { useEffect, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { MdDelete, MdOutlineFileCopy, MdUploadFile } from "react-icons/md";
import { useLocation } from "react-router-dom";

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

export default function Maps() {
    const {
        control,
        watch,
        setValue,
        reset,
        clearErrors,
        formState: { errors },
    } = useForm({
        defaultValues: {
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
        },
    });

    // useFieldArray para manejar arrays de campos para análisis
    const { fields, append, remove } = useFieldArray({
        control,
        name: "analyses",
    });

    const location = useLocation();

    const initialData = location.state?.sample || null;
    
    useEffect(() => {
        if (initialData) {
            // Ajustar el objeto inicial
            const adjustedData = {
                ...initialData,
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
        clearErrors();
    }, [initialData, reset, append, remove, clearErrors]);

    // Observar valores actuales para lógica condicional
    const watchedFields = watch();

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

    return (
        <div>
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
                                <label className="mb-2 block">Análisis</label>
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
                                                onSelectionChange={(keys) => {
                                                    const selectedValue =
                                                        Array.from(keys)[0];
                                                    onChange(selectedValue);
                                                }}
                                                label="Seleccionar análisis"
                                                aria-label="Seleccionar análisis"
                                                isRequired
                                                isInvalid={
                                                    errors.analyses?.[index]
                                                        ?.analysesName && true
                                                }
                                                errorMessage={
                                                    errors.analyses?.[index]
                                                        ?.analysesName?.message
                                                }
                                                disabledKeys={usedAnalyses}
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
                                    {subAnalyses.map((subField, subIndex) => (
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
                                                    field: { onChange, value },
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
                                                            onChange={(e) =>
                                                                onChange(
                                                                    e.target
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
                                                                ]?.document &&
                                                                true
                                                            }
                                                            errorMessage={
                                                                errors
                                                                    .analyses?.[
                                                                    index
                                                                ]
                                                                    ?.subAnalyses?.[
                                                                    subIndex
                                                                ]?.document
                                                                    ?.message
                                                            }
                                                        />
                                                    </>
                                                )}
                                            />
                                            <Controller
                                                name={`analyses.${index}.subAnalyses.${subIndex}.comment`}
                                                control={control}
                                                render={({ field }) => (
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
                                                        <MdDelete size={25} />
                                                    }
                                                >
                                                    Eliminar tipo de análisis
                                                </Button>
                                            )}
                                        </div>
                                    ))}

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
                                    startContent={<MdDelete size={25} />}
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
        </div>
    );
}

import {
    Button,
    Input,
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
    Select,
    SelectItem,
    Textarea,
} from "@nextui-org/react";
import { useEffect, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { MdDelete, MdUploadFile } from "react-icons/md";
import { useDispatch } from "react-redux";
import { addAnalysisToSampleAsync, getSampleByIdAsync } from "../../../Redux/sample/sampleAsyncActions";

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

export default function AddSubAnalysesModal({ isOpen, onOpenChange, sample }) {
    const {
        control,
        watch,
        setValue,
        clearErrors,
        handleSubmit,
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

    const dispatch = useDispatch();

    
    const onSubmit = async (data) => {
        const formData = new FormData();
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
        dispatch(addAnalysisToSampleAsync({ sampleId: initialData.id, analysis: formData }));
        dispatch(getSampleByIdAsync(initialData.id));
        onOpenChange(false);
    };

    // useFieldArray para manejar arrays de campos para análisis
    const { fields, append, remove } = useFieldArray({
        control,
        name: "analyses",
    });

    const [disabledAnalyses, setDisabledAnalyses] = useState(new Set());
    const [disabledSubAnalyses, setDisabledSubAnalyses] = useState(new Set());

    const initialData = sample || null;

    useEffect(() => {
        if (initialData) {
            const subAnalysisSet = new Set();
            const analysisDisableCheck = {};

            initialData.analyses?.forEach((analysis) => {
                const subNames =
                    analysis.subAnalyses?.map((sub) => sub?.subAnalysesName) ||
                    [];

                subNames.forEach((name) => {
                    subAnalysisSet.add(name);
                });

                // Agrupar por tipo de análisis
                if (
                    analysis.analysesName &&
                    !analysisDisableCheck[analysis.analysesName]
                ) {
                    analysisDisableCheck[analysis.analysesName] = new Set(
                        subNames,
                    );
                } else if (analysis.analysesName) {
                    subNames.forEach((name) =>
                        analysisDisableCheck[analysis.analysesName].add(name),
                    );
                }
            });

            // Comparar con analysisOptions
            const analysisDisableSet = new Set();

            Object.entries(analysisOptions).forEach(
                ([analysisName, subList]) => {
                    const usedSubs = analysisDisableCheck[analysisName];
                    if (usedSubs && subList.every((sub) => usedSubs.has(sub))) {
                        analysisDisableSet.add(analysisName);
                    }
                },
            );

            setDisabledSubAnalyses(subAnalysisSet);
            setDisabledAnalyses(analysisDisableSet);
        }
        clearErrors();
    }, [initialData, clearErrors]);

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
        <Modal
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            scrollBehavior="inside"
            size="5xl"
            isDismissable={false}
            isKeyboardDismissDisabled={true}
        >
            <ModalContent>
                {(onClose) => (
                    <>
                        <ModalHeader className="flex flex-col gap-1">
                            Agregar tipo de análisis
                        </ModalHeader>
                        <ModalBody>
                            <form
                                id="form-add-analyses"
                                onSubmit={handleSubmit(onSubmit)}
                            >
                                <div className="flex flex-col">
                                    {fields.map((field, index) => {
                                        const selectedanalysesName = watch(
                                            `analyses.${index}.analysesName`,
                                        );

                                        const availableSubAnalyses =
                                            selectedanalysesName
                                                ? analysisOptions[
                                                      selectedanalysesName
                                                  ] || []
                                                : [];

                                        // Acceder directamente a los subanálisis desde watch en vez de usar useFieldArray
                                        const subAnalyses =
                                            watch(
                                                `analyses.${index}.subAnalyses`,
                                            ) || [];

                                        const usedAnalyses = [
                                            ...getUsedAnalyses(index),
                                            ...Array.from(disabledAnalyses),
                                        ];

                                        return (
                                            <>
                                                <div
                                                    key={field.id}
                                                    className="mb-4 flex w-full gap-1"
                                                >
                                                    <div className="mb-4 w-[40%]">
                                                        <h2 className="mb-2">
                                                            Análisis
                                                        </h2>
                                                        <Controller
                                                            name={`analyses.${index}.analysesName`}
                                                            control={control}
                                                            render={({
                                                                field: {
                                                                    onChange,
                                                                    value,
                                                                },
                                                            }) => (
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
                                                                        label="Seleccionar análisis"
                                                                        aria-label="Seleccionar análisis"
                                                                        isRequired
                                                                        isInvalid={
                                                                            errors
                                                                                .analyses?.[
                                                                                index
                                                                            ]
                                                                                ?.analysesName &&
                                                                            true
                                                                        }
                                                                        errorMessage={
                                                                            errors
                                                                                .analyses?.[
                                                                                index
                                                                            ]
                                                                                ?.analysesName
                                                                                ?.message
                                                                        }
                                                                        disabledKeys={
                                                                            usedAnalyses
                                                                        }
                                                                    >
                                                                        {Object.keys(
                                                                            analysisOptions,
                                                                        ).map(
                                                                            (
                                                                                type,
                                                                            ) => (
                                                                                <SelectItem
                                                                                    key={
                                                                                        type
                                                                                    }
                                                                                    value={
                                                                                        type
                                                                                    }
                                                                                >
                                                                                    {
                                                                                        type
                                                                                    }
                                                                                </SelectItem>
                                                                            ),
                                                                        )}
                                                                    </Select>
                                                                </>
                                                            )}
                                                        />
                                                    </div>

                                                    {selectedanalysesName && (
                                                        <div className="flex w-[60%] flex-col gap-4">
                                                            {subAnalyses.map(
                                                                (
                                                                    subField,
                                                                    subIndex,
                                                                ) => (
                                                                    <div
                                                                        key={`${subField.id}-sub-${subIndex}`}
                                                                    >
                                                                        <h2 className="mb-2">
                                                                            Tipo
                                                                            de
                                                                            análisis
                                                                        </h2>
                                                                        <div className="flex w-full flex-col gap-2">
                                                                            <Controller
                                                                                name={`analyses.${index}.subAnalyses.${subIndex}.subAnalysesName`}
                                                                                control={
                                                                                    control
                                                                                }
                                                                                render={({
                                                                                    field: {
                                                                                        onChange,
                                                                                        value,
                                                                                    },
                                                                                }) => {
                                                                                    const usedSubAnalyses =
                                                                                        [
                                                                                            ...getUsedSubAnalyses(
                                                                                                selectedanalysesName,
                                                                                                index,
                                                                                                subIndex,
                                                                                            ),
                                                                                            ...Array.from(
                                                                                                disabledSubAnalyses,
                                                                                            ),
                                                                                        ];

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
                                                                                control={
                                                                                    control
                                                                                }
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
                                                                                            isRequired
                                                                                            accept=".pdf,.txt,.csv,.xlsx"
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
                                                                                control={
                                                                                    control
                                                                                }
                                                                                render={({
                                                                                    field,
                                                                                }) => (
                                                                                    <Textarea
                                                                                        label="Comentario del tipo de análisis"
                                                                                        {...field}
                                                                                    />
                                                                                )}
                                                                            />
                                                                        </div>
                                                                        {subIndex >
                                                                            0 && (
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
                                                                                Eliminar
                                                                                tipo
                                                                                de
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
                                                                    >
                                                                        Añadir
                                                                        tipo de
                                                                        análisis
                                                                    </Button>
                                                                )}
                                                        </div>
                                                    )}
                                                </div>

                                                {index > 0 && (
                                                    <Button
                                                        className="my-4 w-fit bg-red-600 text-white"
                                                        onPress={() =>
                                                            remove(index)
                                                        }
                                                        startContent={
                                                            <MdDelete
                                                                size={25}
                                                            />
                                                        }
                                                    >
                                                        Eliminar análisis
                                                    </Button>
                                                )}
                                            </>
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
                                        startContent={
                                            <MdUploadFile size={25} />
                                        }
                                    >
                                        Agregar Análisis
                                    </Button>
                                )}
                            </form>
                        </ModalBody>
                        <ModalFooter>
                            <Button
                                form="form-add-analyses"
                                className="bg-green-500 text-white transition hover:bg-green-600"
                                type="submit"
                            >
                                Crear análisis
                            </Button>
                            <Button
                                className="bg-red-600 text-white transition hover:bg-red-700"
                                onPress={onClose}
                            >
                                Cancelar
                            </Button>
                        </ModalFooter>
                    </>
                )}
            </ModalContent>
        </Modal>
    );
}

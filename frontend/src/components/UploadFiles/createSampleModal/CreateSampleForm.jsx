import { forwardRef, useEffect, useImperativeHandle } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    resetSucces,
    selectError,
    selectSucces,
} from "../../../Redux/sample/sampleSlice";
import { getSamplesAsync, uploadSampleFileAsync } from "../../../Redux/sample/sampleAsyncActions";
import { yupResolver } from "@hookform/resolvers/yup";
import { useFieldArray, useForm } from "react-hook-form";
import { uploadFileSchema } from "../../../validation/UploadFileSchema";
import ConsentInformed from "./ConsentInformed";
import DocumentEntry from "./DocumentEntry";
import { ModalError } from "../../ui/ModalError";
import { ModalSucces } from "../../ui/ModalSucces";
import { MdUploadFile } from "react-icons/md";
import { Button } from "@heroui/react";

/**
 * Un componente funcional que maneja la carga de archivos de muestra y sus documentos asociados.
 * Utiliza React-Redux para la gestión del estado, React-Hook-Form para el manejo de formularios y Yup para la validación de formularios.
 *
 * @param {object} props - los accesorios del componente.
 * @param {object} ref - la referencia del componente para métodos imperativos.
 * @returns {JSX.Element} - el componente renderizado.
 */
// eslint-disable-next-line react/display-name
const CreateSampleForm = forwardRef((props, ref) => {
    // Inicialización del formulario con React-Hook-Form
    const {
        register,
        control,
        reset,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(uploadFileSchema),
        defaultValues: props.defaultValues || {
            informedConsent:"",
            documents: [{ analysisType: "", comment: "", file: null }],
        },
    });

    // Uso de Redux para el manejo de estado
    const dispatch = useDispatch();
    const error = useSelector(selectError);
    const succes = useSelector(selectSucces);

    // Uso de React-Hook-Form para manejar arrays de campos
    const { fields, append, remove } = useFieldArray({
        control,
        name: "documents",
    });

    // Cargar documentos si existen
    useEffect(() => {
        if (props.defaultValues?.uploadDocuments) {
            props.defaultValues.uploadDocuments.forEach((doc) => {
                append({
                    analysisType: doc.analysisType,
                    comment: doc.comment,
                    file: doc.route,
                })
            });
        }
    }, [props.defaultValues, setValue]);

    // Efectos para mostrar y escuchar eventos de los modales
    useEffect(() => {
        if (error) {
            document.getElementById("error").showModal();
        }
    }, [error]);

    useEffect(() => {
        const modal = document.getElementById("succes");
        const closeModalHandler = () => {
            dispatch(resetSucces());
        };

        if (succes) {
            // Mostrar el modal
            modal.showModal();

            // Escuchar el evento 'close' del modal
            modal.addEventListener("close", closeModalHandler);
        }
    }, [succes]);

    // Función para manejar la subida de archivos
    const isSubmit = (data) => {
        const formData = new FormData();
        formData.append("comment", data.comment);
        formData.append("informedConsent", data.informedConsent[0]); // manejar el archivo como un array
        
        data.documents.forEach((doc, index) => {
            formData.append(`uploadDocumentsRequestDTOList[${index}].file`, doc.file[0]);
            formData.append(`uploadDocumentsRequestDTOList[${index}].analysisType`, doc.analysisType);
            formData.append(`uploadDocumentsRequestDTOList[${index}].comment`, doc.comment);
        });
        dispatch(uploadSampleFileAsync(formData))
        .then(() => {
            dispatch(getSamplesAsync());
        });
        reset();
        document.getElementById("my_modal_1").close();
    };

    // Uso de React para exponer métodos imperativos
    useImperativeHandle(ref, () => ({
        submit: handleSubmit(isSubmit),
        reset: () => reset(),
        setFormValues: (values) => {
            reset(values);
        },
    }));

    // Renderización del componente
    return (
        <>
            <form
                onSubmit={handleSubmit(isSubmit)}
                encType="multipart/form-data"
            >
                <ConsentInformed register={register} errors={errors} />
                <h3 className="text-center text-lg font-bold">
                    Archivos a Subir
                </h3>
                {fields.map((field, index) => (
                    <DocumentEntry
                        key={field.id}
                        index={index}
                        register={register}
                        errors={errors}
                        remove={() => remove(index)}
                        existingFilePath={props.defaultValues?.uploadDocuments?.[index]?.route}
                    />
                ))}

                {/* Botón para añadir otro documento */}
                <Button
                    type="button"
                    className="bg-amber-400"
                    onPress={() =>
                        append({
                            analysisType: "",
                            comment: "",
                            file: null,
                        })
                    }
                >
                    Añadir Archivo
                    <MdUploadFile className="size-7" />
                </Button>
            </form>

            {error && <ModalError id="error" error={error} />}
            {succes && (
                <ModalSucces
                    id="succes"
                    title={"Operación exitosa"}
                    message={"Muestra subida con exito"}
                />
            )}
    </>);
});

export default CreateSampleForm;

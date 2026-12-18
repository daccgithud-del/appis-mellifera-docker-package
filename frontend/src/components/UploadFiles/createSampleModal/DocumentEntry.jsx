import { MdDelete } from "react-icons/md";
/**
 * Un componente funcional que representa una única entrada de documento en un formulario.
 * Incluye un menú desplegable para seleccionar el tipo de análisis, una entrada de archivo, un área de texto de comentarios,
 * y un botón de eliminación opcional.
 *
 * @param {Función} props.register: una función proporcionada por React-Hook-Form para registrar campos de entrada.
 * @param {number} props.index: el índice de la entrada del documento en la matriz del formulario.
 * @param {Object} props.errors: un objeto que contiene errores de validación para los campos del formulario.
 * @param {Función} props.remove: una función para eliminar la entrada del documento actual de la matriz del formulario.
 * @param {string} props.existingFilePath: una cadena que representa la ruta de un archivo existente.
 *
 * @returns {JSX.Element}: el componente de entrada de documentos renderizado.
 */
const DocumentEntry = ({
    register,
    index,
    errors,
    remove,
    existingFilePath,
}) => {
    return (
        <div className="flex flex-col items-center md:flex-row border-b mb-4 border-gray-300">
            <div className="my-4 flex w-full grow flex-col items-center gap-3 md:flex-row md:gap-0">
                <div className="mr-3">
                    <select
                        className="select select-bordered"
                        {...register(`documents[${index}].analysisType`)}
                    >
                        <option value="" disabled>
                            Selecciona el archivo a subir
                        </option>
                        <option>Análisis fisicoquimico</option>
                        <option>Actividad biológica</option>
                        <option>Análisis cromatográfico</option>
                        <option>Análisis de espectroscopia</option>
                        <option>Huella de origen</option>
                    </select>
                    {errors?.documents?.[index]?.analysisType && (
                        <p className="text-start text-xs font-semibold text-red-500">
                            {errors.documents[index].analysisType.message}
                        </p>
                    )}
                </div>
                <div>
                    <label className="mx-auto flex w-max cursor-pointer rounded bg-gray-800 px-4 py-2.5 text-xs font-medium text-white outline-none hover:bg-gray-700">
                        {existingFilePath
                            ? "CAMBIAR ARCHIVO"
                            : "SELECCIONAR ARCHIVO"}
                        <input
                            {...register(`documents[${index}].file`)}
                            type="file"
                            className="hidden"
                            required={!existingFilePath}
                        />
                    </label>
                    {errors?.documents?.[index]?.file && (
                        <p className="text-start text-xs font-semibold text-red-500">
                            {errors.documents[index].file.message}
                        </p>
                    )}
                </div>
                <div className="flex w-full flex-1 flex-row items-center font-semibold">
                    <p className="ml-6 mr-3 w-fit">Comentario: </p>
                    <div className="w-full">
                        <textarea
                            className="textarea textarea-bordered w-full"
                            placeholder="Comentario"
                            {...register(`documents[${index}].comment`)}
                        ></textarea>
                        {errors?.documents?.[index]?.comment && (
                            <p className="text-start text-xs font-semibold text-red-500">
                                {errors.documents[index].comment.message}
                            </p>
                        )}
                    </div>
                </div>
            </div>
            {/* Botón para eliminar el documento */}
            {index > 0 && (
                <button
                    type="button"
                    className="btn ml-5 bg-red-600 text-red-100 hover:bg-red-100 hover:text-red-600"
                    onClick={remove}
                >
                    <MdDelete className="size-6" /> Eliminar
                </button>
            )}
        </div>
    );
};

export default DocumentEntry;

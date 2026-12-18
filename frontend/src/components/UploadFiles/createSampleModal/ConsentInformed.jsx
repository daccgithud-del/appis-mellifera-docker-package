/**
 * Este componente funcional representa una sección de formulario para cargar un documento de consentimiento informado y agregar un comentario.
 *
 * @function ConsentInformed
 * @param {Función} props.register: una función proporcionada por React-Hook-Form para registrar campos de entrada.
 * @param {Object} props.errors: un objeto que contiene errores de validación para los campos de entrada.
 *
 * @returns {JSX.Element}: un elemento JSX que representa la sección del formulario.
 */
const ConsentInformed = ({ register, errors }) => {
    return (
        <div className="flex grow flex-col items-center gap-3 md:flex-row md:gap-0">
            <p className="mr-3 w-fit font-semibold">
                Adjunta el consentimiento informado
            </p>
            <div>
                <label className="mx-auto flex w-max cursor-pointer rounded bg-gray-800 px-4 py-2.5 text-xs font-medium text-white outline-none hover:bg-gray-700">
                    SELECCIONAR ARCHIVO
                    <input
                        {...register("informedConsent")}
                        type="file"
                        className="hidden"
                        required
                    />
                </label>
                {errors.informedConsent && (
                    <p className="text-start text-xs font-semibold text-red-500">
                        {errors.informedConsent.message}
                    </p>
                )}
            </div>
            <div className="flex w-full flex-1 flex-row items-center font-semibold">
                <p className="ml-6 mr-3 w-fit ">Comentario: </p>
                <div className="w-full">
                    <textarea
                        className="textarea textarea-bordered w-full"
                        placeholder="Comentario"
                        {...register("comment")}
                    ></textarea>
                    {errors.comment && (
                        <p className="text-start text-xs font-semibold text-red-500">
                            {errors.comment.message}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ConsentInformed;

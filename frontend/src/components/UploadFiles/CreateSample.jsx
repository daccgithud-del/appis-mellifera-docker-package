import { useRef } from "react";
import CreateSampleForm from "./createSampleModal/CreateSampleForm";
import { IoMdCloudUpload } from "react-icons/io";
import { Button } from "@heroui/react";

/**
 * Esta función se encarga de renderizar un diálogo modal para crear una muestra.
 * Incluye un botón para abrir el diálogo, un formulario para subir archivos y un botón para enviar el formulario.
 *
 * @returns {JSX.Element} - Un componente de React que representa el diálogo modal.
 */
export default function CreateSample() {
    const formRef = useRef(null);

    /**
     * Maneja el evento de clic en el botón para enviar el formulario.
     */
    const handleButtonClick = () => {
        if (formRef.current) {
            formRef.current.submit();
        }
    };

    return (
        <div className="m-5">
            <h3 className="text-lg font-bold">Cargar Muestra</h3>
            <div className="my-5">
                <CreateSampleForm ref={formRef} />
            </div>
            <div className="modal-action">
                <Button
                    className="bg-amber-500 font-bold"
                    onPress={handleButtonClick}
                    startContent={<IoMdCloudUpload className="size-7" />}
                >
                    Crear Muestra
                </Button>
            </div>
        </div>
    );
}

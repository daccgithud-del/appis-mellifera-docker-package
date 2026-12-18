/* Modal usado para mostrar los errores */
export const ModalError = ({ id, error }) => {
    return (
        <dialog id={id} className="modal">
            <div className="modal-box">
                <h3 className="text-red-500 text-lg font-bold">Error</h3>
                <p className="text-red-800 py-2">{error}</p>
            </div>
            <form method="dialog" className="modal-backdrop">
                <button>cerrar</button>
            </form>
        </dialog>
    );
};

/* Modal usado para mostrar las opereaciones exitosas */
export const ModalSucces = ({ id, message, title }) => {
    return (
        <dialog id={id} className="modal">
            <div className="modal-box">
                <h3 className="text-lime-600 text-lg font-bold">{title}</h3>
                <p className="text-green-700 py-2">{message}</p>
            </div>
            <form method="dialog" className="modal-backdrop">
                <button>cerrar</button>
            </form>
        </dialog>
    );
};

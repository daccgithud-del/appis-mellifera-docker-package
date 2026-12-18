import { useDispatch } from "react-redux";
import {
    UniQuindio,
    ISER,
    UniAmazonia,
    Minciencias,
    AppisIcon,
    appisLetra,
} from "../assets/img";
import { logout } from "../Redux/auth/authSlice";
/* El componente "Footer", contiene le pie de pagina, el cual esta compuesto por los logos, de 
Minciencias Colombia, Universidad del Quindio, Instituto Superior de Educacion Rural y Universidad del Amazonia
 */
export default function Footer() {
    const dispatch = useDispatch();
    
    return (
        <footer className="flex flex-col items-center bg-white p-3 sm:flex-row">
            <a
                href="https://minciencias.gov.co/"
                target="_blank"
                rel="noopener noreferrer"
            >
                <img
                    src={Minciencias}
                    alt="Logo Minciencias Colombia"
                    className=" max-h-9"
                />
            </a>
            <div className="grow" />
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:mt-0 sm:justify-end sm:gap-2">
                <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-row sm:w-auto w-full items-center justify-center"
                    onClick={()=>{
                        dispatch(logout());
                    }}
                >
                    <img
                        src={AppisIcon}
                        alt="Icono de appis"
                        loading="lazy"
                        className="h-auto max-h-14 w-auto sm:max-h-14"
                    />
                    <img
                        src={appisLetra}
                        alt="Icono letras de appis"
                        loading="lazy"
                        className="h-auto max-h-14 w-auto sm:max-h-14"
                    />
                </a>
                <a
                    href="https://www.uniquindio.edu.co/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <img
                        src={UniQuindio}
                        alt="Logo Universidad del Quindio"
                        className="h-auto max-h-14 w-auto sm:max-h-14"
                    />
                </a>
                <a
                    href="https://www.iser.edu.co/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <img
                        src={ISER}
                        alt="Logo Instituto Superior de Educacion Rural"
                        className="h-auto max-h-14 w-auto sm:max-h-14"
                    />
                </a>
                <a
                    href="https://www.uniamazonia.edu.co/inicio/index.php/es/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <img
                        src={UniAmazonia}
                        alt="Logo Universidad del Amazonia"
                        className="h-auto max-h-14 w-auto sm:max-h-14"
                    />
                </a>
            </div>
        </footer>
    );
}

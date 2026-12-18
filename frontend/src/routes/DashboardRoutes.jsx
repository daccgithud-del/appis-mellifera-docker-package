import Dashboard from "./../views/Dashboard";
import TableList from "./../views/TableList";
import Icons from "../views/Users";
import Maps from "./../views/Maps";
import Notifications from "./../views/Notifications";
import { BsClipboard2Check, BsPieChart } from "react-icons/bs";
import { MdAssessment, MdOutlineCloudUpload } from "react-icons/md";
import { FaUsers } from "react-icons/fa";
import { PiMapPinLight } from "react-icons/pi";
import { GoBell } from "react-icons/go";
import AnalizeSample from "../views/AnalyzeSample";
import UploadSample from "../views/UploadSample";
import {
    ALL_ROLES,
    ROLES,
    ROLES_ANALISIS,
    ROLES_ANALISIS_CALORIMETRIA,
    ROLES_ANALISIS_FISICOQUIMICO,
} from "../constans/roles";
import DocumentView from "../components/UploadFiles/DocumentView";
import { TbTablePlus } from "react-icons/tb";
import UploadCorrelate from "../views/UploadCorrelate";

// Análisis de la miel: vista de selección y los dos análisis
import { BsThermometer } from "react-icons/bs";
import { GoBeaker } from "react-icons/go";
import AnalyzeCalorimetria from "../views/AnalyzeCalorimetria";
import SeleccionAnalisis from "../views/SeleccionAnalisis";


/* "DashboardRoutes" es una matriz de objetos, cada objeto en la matriz
representa una configuración de ruta para una vista. Cada objeto contiene propiedades como
`path` (la ruta URL de la ruta), `name` (el nombre de la ruta), `icon` (el componente de icono a
visualización de la ruta), `component` (el componente de React que se representará para la ruta), `layout` (el
diseño donde se representará el componente) y "role" (el rol requerido para acceder a la ruta).
Las rutas con `sub: true` se muestran en el menú como subopciones de la ruta anterior. */
const DashboardRoutes = [
    {
        path: "/dashboard",
        name: "Dashboard",
        icon: BsPieChart,
        component: Dashboard,
        layout: "/admin",
        role: ALL_ROLES,
    },
    {
        path: "/table",
        name: "Lista de Muestras",
        icon: BsClipboard2Check,
        component: TableList,
        layout: "/admin",
        role: [ROLES.ADMIN, ROLES.ANALYST, ROLES.BEEKEEPER, ROLES.INSTITUTIONS],
    },
    {
        path: "/table/documents",
        name: "Documentos de la muestra",
        component: DocumentView,
        layout: "/admin",
        role: [ROLES.ADMIN, ROLES.ANALYST, ROLES.BEEKEEPER, ROLES.INSTITUTIONS],
        hidden: true,
    },
    {
        path: "/uploadcorrelate",
        name: "Correlacionar Muestra",
        component: UploadCorrelate,
        layout: "/admin",
        role: [ROLES.ADMIN, ROLES.ANALYST],
        hidden: true,
    },
    {
        path: "/uploadcorrelate/:id",
        component: UploadCorrelate,
        layout: "/admin",
        role: [ROLES.ADMIN, ROLES.ANALYST],
        hidden: true,
    },
    {
        path: "/uploadcorrelate/:id",
        component: UploadCorrelate,
        layout: "/admin",
        role: [ROLES.ADMIN, ROLES.ANALYST],
        hidden: true,
    },
    {
        path: "/uploadsample",
        name: "Subir Muestra",
        icon: MdOutlineCloudUpload,
        component: UploadSample,
        layout: "/admin",
        role: [ROLES.ADMIN, ROLES.ANALYST],
    },
    {
        // Punto de entrada: el usuario elige qué análisis hacer
        path: "/analisis",
        name: "Análisis de muestras",
        icon: MdAssessment,
        component: SeleccionAnalisis,
        layout: "/admin",
        role: ROLES_ANALISIS,
    },
    {
        // Modelo fisicoquímico de la plataforma (pH, acidez, humedad y HMF)
        path: "/analyzesample",
        name: "Análisis fisicoquímico",
        icon: GoBeaker,
        component: AnalizeSample,
        layout: "/admin",
        role: ROLES_ANALISIS_FISICOQUIMICO,
        sub: true,
    },
    {
        // Modelo de calorimetría SVM (LDA) del servicio calorimetria-service
        path: "/calorimetria",
        name: "Análisis de calorimetría",
        icon: BsThermometer,
        component: AnalyzeCalorimetria,
        layout: "/admin",
        role: ROLES_ANALISIS_CALORIMETRIA,
        sub: true,
    },
    {
        path: "/users",
        name: "Usuarios",
        icon: FaUsers,
        component: Icons,
        layout: "/admin",
        role: [ROLES.ADMIN],
    },
    {
        path: "/maps",
        name: "Mapas",
        icon: PiMapPinLight,
        component: Maps,
        layout: "/admin",
        role: [ROLES.ADMIN],
    },
    {
        path: "/notifications",
        name: "Notificaciones",
        icon: GoBell,
        component: Notifications,
        layout: "/admin",
        role: [ROLES.ADMIN],
    },
];

export default DashboardRoutes;

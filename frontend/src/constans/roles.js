import {
    FaUserShield,
    FaUser,
    FaMicroscope,
    FaSeedling,
    FaUniversity,
} from "react-icons/fa";

export const ROLES = {
    USER: "USER",
    ADMIN: "ADMIN",
    ANALYST: "ANALYST",
    BEEKEEPER: "BEEKEEPER",
    INSTITUTIONS: "INSTITUTIONS",
};

export const ROLE_LABELS_ES = {
    USER: "Usuario",
    ADMIN: "Administrador",
    ANALYST: "Analista",
    BEEKEEPER: "Apicultor",
    INSTITUTIONS: "Institución",
};

export const ROLE_ICONS = {
    ADMIN: FaUserShield,
    USER: FaUser,
    ANALYST: FaMicroscope,
    BEEKEEPER: FaSeedling,
    INSTITUTIONS: FaUniversity,
};

export const ALL_ROLES = [
    ROLES.ADMIN,
    ROLES.USER,
    ROLES.ANALYST,
    ROLES.BEEKEEPER,
    ROLES.INSTITUTIONS,
];

// Roles que pueden usar cada análisis de la miel. Los usan las rutas
// (routes/DashboardRoutes.jsx) y la vista de selección (views/SeleccionAnalisis.jsx),
// para que el permiso se defina en un solo lugar.
export const ROLES_ANALISIS_FISICOQUIMICO = [ROLES.ADMIN];
export const ROLES_ANALISIS_CALORIMETRIA = [ROLES.ADMIN, ROLES.ANALYST];
export const ROLES_ANALISIS = [ROLES.ADMIN, ROLES.ANALYST];

export const REGISTER_ROLES = [
    ROLES.USER,
    ROLES.BEEKEEPER,
];

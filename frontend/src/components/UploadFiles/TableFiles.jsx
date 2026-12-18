import { useEffect, useState, useMemo, useCallback } from "react";
import {
    Table,
    TableHeader,
    TableBody,
    TableColumn,
    TableRow,
    TableCell,
    Dropdown,
    DropdownTrigger,
    DropdownMenu,
    DropdownItem,
    Button,
    Input,
    Switch,
    Spinner,
    useDisclosure,
} from "@heroui/react";
import {
    IoSearch,
    IoTrashOutline,
    IoCreateOutline,
    IoDownloadOutline,
} from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import {
    selectSamples,
    selectIsLoading,
    setSelectedSample,
} from "../../Redux/sample/sampleSlice";
import { selectRole } from "../../Redux/auth/authSlice";
import {
    deleteSampleAsync,
    downloadFileAsync,
    downloadSampleAsync,
    getSamplesAsync,
    getSamplesByBeekeeperAsync,
    requestCorrelationAsync,
    sendEmailToBeekeperAsync,
    updateSampleStatusAsync,
} from "../../Redux/sample/sampleAsyncActions";
import { FaChevronDown, FaFileDownload } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "./../Modal/ConfirmModal";
import { TbMailFast } from "react-icons/tb";
import { MdOutlineAttachEmail } from "react-icons/md";

/* Cabezera de las columnas de la tabla */
const columns = [
    {
        key: "name",
        label: "ID de muestra",
    },
    {
        key: "emailBeekeeper",
        label: "Email de apicultor",
    },
    {
        key: "typeContainer",
        label: "Tipo de recipiente",
    },
    {
        key: "dateReceipt",
        label: "Fecha de recepción",
    },
    {
        key: "dateHarvest",
        label: "Fecha de cosecha",
    },
    {
        key: "createdBy",
        label: "Responsable",
    },
    {
        key: "createdAt",
        label: "Fecha de creación",
    },
    {
        key: "updatedBy",
        label: "Responsable de actualización",
    },
    {
        key: "updatedAt",
        label: "Fecha de actualización",
    },
    {
        key: "comment",
        label: "Comentario",
    },
    {
        key: "analyses",
        label: "Trazabilidad",
    },
    {
        key: "enabled",
        label: "Habilitar",
    },
    {
        key: "actions",
        label: "Acciones",
    },
];

const INITIAL_VISIBLE_COLUMNS = [
    "name",
    "createdBy",
    "updatedAt",
    "comment",
    "analyses",
    "enabled",
    "actions",
];

/**
 * TableFiles es un componente que muestra una tabla con datos de muestra.
 * Incluye funcionalidades de filtrado, ordenamiento y acciones para cada muestra.
 *
 * @returns {JSX.Element} - El componente TableFiles.
 */
export default function TableFiles() {
    const dispatch = useDispatch();
    const data = useSelector(selectSamples);
    const isLoading = useSelector(selectIsLoading);
    const role = useSelector(selectRole);

    const [searchQuery, setSearchQuery] = useState("");
    const [filteredData, setFilteredData] = useState(data);
    const [action, setAction] = useState(null);
    const [sortDescriptor, setSortDescriptor] = useState({
        column: "createdAt",
        direction: "ascending",
    });

    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [visibleColumns, setVisibleColumns] = useState(
        new Set(INITIAL_VISIBLE_COLUMNS),
    );
    const navigate = useNavigate();

    /* Obtiene los datos de muestra cuando el componente se monta. */
    useEffect(() => {
        if (role === "BEEKEEPER") {
            dispatch(getSamplesByBeekeeperAsync());
        } else {
            dispatch(getSamplesAsync());
        }
    }, [dispatch, role]);

    useEffect(() => {
        // Filtrar los datos cuando el valor de búsqueda cambia.
        if (searchQuery.trim() === "") {
            setFilteredData(data);
        } else {
            const lowerCaseQuery = searchQuery.toLowerCase();
            console.log("data", data);
            const filtered = data.filter((item) =>
                columns.some((col) =>
                    item[col.key]
                        ?.toString()
                        .toLowerCase()
                        .includes(lowerCaseQuery),
                ),
            );
            console.log("Filtered data:", filtered);
            setFilteredData(filtered);
        }
    }, [searchQuery, data]);

    /* Limpia el campo del input de búsqueda.  */
    const onClear = useCallback(() => {
        setSearchQuery("");
    }, []);

    /* Contenido superior de la tabla, input debúsqueda (filtro de muestras). */
    const topContent = useMemo(() => {
        return (
            <div className="flex gap-3">
                <Input
                    isClearable
                    placeholder="Buscar..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    startContent={<IoSearch className="size-6" />}
                    onClear={() => onClear()}
                    className="max-w-xs"
                />
                <Dropdown>
                    <DropdownTrigger className="hidden sm:flex">
                        <Button
                            endContent={
                                <FaChevronDown className="text-small" />
                            }
                            variant="flat"
                        >
                            Columnas
                        </Button>
                    </DropdownTrigger>
                    <DropdownMenu
                        disallowEmptySelection
                        aria-label="Columnas de la tabla"
                        closeOnSelect={false}
                        selectedKeys={visibleColumns}
                        selectionMode="multiple"
                        onSelectionChange={setVisibleColumns}
                    >
                        {columns.map((column) => (
                            <DropdownItem
                                key={column.key}
                                className="capitalize"
                            >
                                {column.label}
                            </DropdownItem>
                        ))}
                    </DropdownMenu>
                </Dropdown>
            </div>
        );
    }, [searchQuery, onClear, visibleColumns]);

    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) =>
            Array.from(visibleColumns).includes(column.key),
        );
    }, [visibleColumns]);

    /**
     * Función para descargar archivos.
     *
     * @param {string} filePath - La ruta del archivo a descargar.
     */
    const handleDownload = async (filePath) => {
        await dispatch(downloadFileAsync(filePath));
    };

    /**
     * Función para eliminar muestras.
     *
     * @param {string} id - El id de la muestra a eliminar.
     */
    const deleteSample = async (id) => {
        await dispatch(deleteSampleAsync(id));
        await dispatch(getSamplesAsync());
    };

    /**
     * Función para habilitar o deshabilitar una muestra.
     *
     * @param {string} id - El id de la muestra a habilitar o deshabilitar.
     */
    const updateSampleStatus = async (id) => {
        await dispatch(updateSampleStatusAsync(id));
        await dispatch(getSamplesAsync());
    };

    const openConfirmModal = async (action) => {
        setAction(() => action);
        onOpen();
    };

    const sortedItems = useMemo(() => {
        return [...filteredData].sort((a, b) => {
            let first = a[sortDescriptor.column];
            let second = b[sortDescriptor.column];
            // Manejo de booleanos
            if (typeof first === "boolean" && typeof second === "boolean") {
                first = first ? 1 : 0;
                second = second ? 1 : 0;
            }
            const cmp = first < second ? -1 : first > second ? 1 : 0;

            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, filteredData]);

    const handleUpdateSample = (sample) => {
        dispatch(setSelectedSample(sample));
        navigate("/admin/uploadsample");
    };

    const handleDownloadSample = (name) => {
        dispatch(downloadSampleAsync(name));
    };

    const handleRequestCorrelation = (id) => {
        dispatch(requestCorrelationAsync(id));
    };

    const handleOpenDocuments = (sample) => {
        dispatch(setSelectedSample(sample));
        navigate("/admin/table/documents");
    };

    const handleSendEmail = (sampleId) => {
        dispatch(sendEmailToBeekeperAsync(sampleId));
    };

    /**
     * Si no se han cargado las muestras, muestra un spinner.
     */
    if (isLoading)
        return (
            <div className="mt-20 flex h-full w-full items-center justify-center">
                <Spinner color="primary" />
            </div>
        );

    return (
        <>
            <Table
                aria-label="Sample data table"
                topContent={topContent}
                sortDescriptor={sortDescriptor}
                onSortChange={setSortDescriptor}
                topContentPlacement="outside"
            >
                <TableHeader
                    columns={headerColumns.filter((column) => {
                        // Mostrar todas las columnas si el rol es ADMIN
                        if (role === "ADMIN") return true;

                        // Si no es ADMIN, ocultar columnas específicas (como "enabled")
                        return column.key !== "enabled";
                    })}
                >
                    {(column) => (
                        <TableColumn
                            key={column.key}
                            align={
                                column.key === "actions" ? "center" : "start"
                            }
                            allowsSorting={column.sortable}
                        >
                            {column.label}
                        </TableColumn>
                    )}
                </TableHeader>
                {/* Muestra las muestras filtradas y las mapea. */}
                <TableBody
                    items={
                        sortedItems?.filter(
                            (item) => role !== "USER" || item.enabled,
                        ) || []
                    }
                    emptyContent={"No hay muestras"}
                >
                    {(item) => (
                        <TableRow key={item.id}>
                            {headerColumns
                                .filter((column) => {
                                    // Mostrar todas las columnas si el rol es "ADMIN"
                                    if (role === "ADMIN") return true;

                                    // Si no es ADMIN, ocultar "actions" y "enable"
                                    return column.key !== "enabled";
                                })
                                .map((column) => (
                                    <TableCell
                                        key={column.key}
                                        className={
                                            column.key === "informedConsent"
                                                ? "text-center"
                                                : ""
                                        }
                                    >
                                        {column.key === "informedConsent" ? (
                                            <button
                                                onClick={() =>
                                                    handleDownload(
                                                        item[column.key],
                                                    )
                                                }
                                                className="rounded bg-blue-500 p-2 text-white"
                                            >
                                                <FaFileDownload className="size-7 text-white" />
                                            </button>
                                        ) : column.key === "analyses" &&
                                          item[column.key] === null ? (
                                            <p className="ml-4">
                                                No hay analisis
                                            </p>
                                        ) : column.key === "analyses" ? (
                                            <Button
                                                onPress={() =>
                                                    handleOpenDocuments(item)
                                                }
                                            >
                                                Abrir Documentos
                                            </Button>
                                        ) : column.key === "updatedAt" ? (
                                            new Date(
                                                item[column.key],
                                            ).toLocaleString("es-CO", {
                                                timeZone: "America/Bogota",
                                                year: "numeric",
                                                month: "2-digit",
                                                day: "2-digit",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                                second: "2-digit",
                                            })
                                        ) : column.key === "createdAt" ? (
                                            new Date(
                                                item[column.key],
                                            ).toLocaleString("es-CO", {
                                                timeZone: "America/Bogota",
                                                year: "numeric",
                                                month: "2-digit",
                                                day: "2-digit",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                                second: "2-digit",
                                            })
                                        ) : column.key === "dateReceipt" ? (
                                            new Date(
                                                item[column.key],
                                            ).toLocaleString("es-CO", {
                                                timeZone: "America/Bogota",
                                                year: "numeric",
                                                month: "2-digit",
                                                day: "2-digit",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                                second: "2-digit",
                                            })
                                        ) : column.key === "dateHarvest" ? (
                                            new Date(
                                                item[column.key],
                                            ).toLocaleString("es-CO", {
                                                timeZone: "America/Bogota",
                                                year: "numeric",
                                                month: "2-digit",
                                                day: "2-digit",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                                second: "2-digit",
                                            })
                                        ) : column.key === "enabled" ? (
                                            <Switch
                                                isSelected={item.enabled}
                                                onValueChange={() =>
                                                    updateSampleStatus(item.id)
                                                }
                                                size="sm"
                                            ></Switch>
                                        ) : column.key === "actions" ? (
                                            <Dropdown>
                                                <DropdownTrigger>
                                                    <Button variant="bordered">
                                                        Acción
                                                    </Button>
                                                </DropdownTrigger>
                                                <DropdownMenu
                                                    aria-label="Dropdown Variants"
                                                    onAction={(key) => {
                                                        switch (key) {
                                                            case "delete":
                                                                setTitle(
                                                                    "Eliminar muestra",
                                                                );
                                                                setDescription(
                                                                    "Quiere eliminar la muestra ?",
                                                                );
                                                                openConfirmModal(
                                                                    () =>
                                                                        deleteSample(
                                                                            item.id,
                                                                        ),
                                                                );
                                                                break;

                                                            case "edit":
                                                                handleUpdateSample(
                                                                    item,
                                                                );
                                                                break;

                                                            case "requestCorrelation":
                                                                handleRequestCorrelation(
                                                                    item.id,
                                                                );
                                                                break;

                                                            case "downloadCorrelation":
                                                                handleDownload(
                                                                    item.correlationReport.route,
                                                                );
                                                                break;

                                                            case "download":
                                                                handleDownloadSample(
                                                                    item.name,
                                                                );
                                                                break;

                                                            case "sendEmail":
                                                                handleSendEmail(
                                                                    item.id,
                                                                );
                                                                break;

                                                            default:
                                                                console.warn(
                                                                    "Acción no reconocida:",
                                                                    key,
                                                                );
                                                        }
                                                    }}
                                                >
                                                    <DropdownItem
                                                        key="download"
                                                        startContent={
                                                            <IoDownloadOutline />
                                                        }
                                                    >
                                                        Descargar muestra
                                                    </DropdownItem>

                                                    {role == "BEEKEEPER" &&
                                                        (item.correlationReport ? (
                                                            <DropdownItem
                                                                key="downloadCorrelation"
                                                                color="warning"
                                                                className="text-amber-600"
                                                                startContent={
                                                                    <IoDownloadOutline />
                                                                }
                                                            >
                                                                Descargar
                                                                correlación
                                                            </DropdownItem>
                                                        ) : (
                                                            <DropdownItem
                                                                key="requestCorrelation"
                                                                color="warning"
                                                                className="text-amber-600"
                                                                startContent={
                                                                    <MdOutlineAttachEmail />
                                                                }
                                                            >
                                                                Solicitar
                                                                correlación
                                                            </DropdownItem>
                                                        ))}

                                                    {(role === "ADMIN" ||
                                                        role === "ANALYST") && (
                                                        <>
                                                            <DropdownItem
                                                                key="edit"
                                                                startContent={
                                                                    <IoCreateOutline />
                                                                }
                                                            >
                                                                Editar muestra
                                                            </DropdownItem>
                                                            <DropdownItem
                                                                key="sendEmail"
                                                                startContent={
                                                                    <TbMailFast />
                                                                }
                                                            >
                                                                Enviar correo
                                                            </DropdownItem>
                                                            <DropdownItem
                                                                key="delete"
                                                                className="text-danger"
                                                                color="danger"
                                                                startContent={
                                                                    <IoTrashOutline />
                                                                }
                                                            >
                                                                Eliminar muestra
                                                            </DropdownItem>
                                                        </>
                                                    )}
                                                </DropdownMenu>
                                            </Dropdown>
                                        ) : (
                                            item[column.key].toString()
                                        )}
                                    </TableCell>
                                ))}
                        </TableRow>
                    )}
                </TableBody>
            </Table>
            {isOpen && (
                <ConfirmModal
                    isOpen={isOpen}
                    onOpenChange={onOpenChange}
                    title={title}
                    description={description}
                    action={action}
                />
            )}
        </>
    );
}

import { useCallback, useMemo, useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableColumn,
    TableHeader,
    TableRow,
    Button,
    Tooltip,
    DropdownItem,
    DropdownMenu,
    DropdownTrigger,
    Dropdown,
    Input,
    Pagination,
    useDisclosure,
} from "@heroui/react";

import { useDispatch, useSelector } from "react-redux";
import {
    deleteInformedConsentAsync,
    deleteSubAnalysisAsync,
    downloadFileAsync,
} from "../../Redux/sample/sampleAsyncActions";
import { BiEdit } from "react-icons/bi";
import { FiDelete, FiSearch } from "react-icons/fi";
import { FaChevronDown, FaPlus } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { TbArrowBackUp } from "react-icons/tb";
import { LuFileDown } from "react-icons/lu";
import ConfirmModal from "../Modal/ConfirmModal";
import AddSubAnalysesModal from "./createSampleModal/AddSubAnalisysModal";
import DocumentChecker from "./DocumentChecker";
import {
    selectSample,
    setSelectedSample,
} from "../../Redux/sample/sampleSlice";
import { selectRole } from "../../Redux/auth/authSlice";

// Cabecera de las columnas de la tabla
const columns = [
    {
        key: "type",
        label: "Tipo",
        sortable: true,
    },
    {
        key: "name",
        label: "Nombre",
        sortable: true,
    },
    {
        key: "createdBy",
        label: "Responsable",
        sortable: true,
    },
    {
        key: "createdAt",
        label: "Fecha de creación",
        sortable: true,
    },
    {
        key: "updatedBy",
        label: "Responsable de actualización",
        sortable: true,
    },
    {
        key: "updatedAt",
        label: "Fecha de actualización",
        sortable: true,
    },
    {
        key: "route",
        label: "Adjunto",
    },
    {
        key: "comment",
        label: "Comentario",
        sortable: true,
    },
    {
        key: "actions",
        label: "Acciones",
    },
];

const INITIAL_VISIBLE_COLUMNS = [
    "type",
    "createdBy",
    "createdAt",
    "route",
    "comment",
    "actions",
];

/**
 * Un componente modal para mostrar una lista de documentos.
 *
 * @param {Array} props.documents: una matriz de objetos de documento para mostrar.
 * @param {boolean} props.isOpen: un valor booleano que indica si el modal está abierto o no.
 * @param {función} props.onClose: una función que se llamará cuando el modal esté cerrado.
 *
 * @returns {JSX.Element}: el componente DocumentModal.
 */
const DocumentView = () => {
    const [filterValue, setFilterValue] = useState("");
    const [page, setPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const hasSearchFilter = Boolean(filterValue);
    const [visibleColumns, setVisibleColumns] = useState(
        new Set(INITIAL_VISIBLE_COLUMNS),
    );
    const [sortDescriptor, setSortDescriptor] = useState({
        column: "type",
        direction: "ascending",
    });
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const {
        isOpen: isOpenAddSubAnalisys,
        onOpen: onOpenAddSubAnalisys,
        onOpenChange: onOpenChangeAddSubAnalisys,
    } = useDisclosure();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [action, setAction] = useState(null);

    const dispatch = useDispatch();

    const navigate = useNavigate();

    const sample = useSelector(selectSample);

    const role = useSelector(selectRole);

    if (!sample) {
        return (
            <p className="text-red-500">
                No se encontró información de la muestra.
            </p>
        );
    }

    /* Una función para manejar la descarga de un archivo */
    const handleDownload = useCallback(
        async (filePath) => {
            await dispatch(downloadFileAsync(filePath));
        },
        [dispatch],
    );

    // Aplanar la estructura de datos
    const flattenDocuments = (
        analyses = [],
        sample,
    ) => {
        const informedConsentDocument = sample.informedConsent
            ? [
                  {
                      type: "Consentimiento informado",
                      name: sample.informedConsent.name,
                      createdBy: sample.informedConsent.createdBy,
                      createdAt: sample.informedConsent.createdAt,
                      updatedBy: sample.informedConsent.updatedBy,
                      updatedAt: sample.informedConsent.updatedAt,
                      route: sample.informedConsent.route,
                      comment:
                          "Documento obligatorio de consentimiento informado",
                      actions: { idSample: sample.id },
                  },
              ]
            : [];

        const correlationDocument = sample.correlationReport
            ? [
                  {
                      type: "Reporte de correlación",
                      name: sample.correlationReport.name,
                      createdBy: sample.correlationReport.createdBy,
                      createdAt: sample.correlationReport.createdAt,
                      updatedBy: sample.correlationReport.updatedBy,
                      updatedAt: sample.correlationReport.updatedAt,
                      route: sample.correlationReport.route,
                      comment: "Reporte de correlación de la muestra",
                      actions: { idSample: sample.id },
                  },
              ]
            : [];

        const analysisDocuments = analyses.flatMap((analysis) =>
            analysis.subAnalyses.map((subAnalysis) => ({
                type: subAnalysis.subAnalysesId,
                name: subAnalysis.subAnalysesName,
                createdBy: subAnalysis.createdBy,
                createdAt: subAnalysis.createdAt,
                updatedBy: subAnalysis.updatedBy,
                updatedAt: subAnalysis.updatedAt,
                route: subAnalysis.document.route,
                comment: subAnalysis.comment,
                actions: {
                    idSample: sample.id,
                    idSubAnalysis: subAnalysis.id,
                },
            })),
        );

        return [...informedConsentDocument, ...correlationDocument, ...analysisDocuments];
    };

    // Datos aplanados para la tabla
    const flattenedDocuments = flattenDocuments(sample.analyses, sample);

    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) =>
            Array.from(visibleColumns).includes(column.key),
        );
    }, [visibleColumns]);

    const filteredItems = useMemo(() => {
        let filteredDocuments = [...flattenedDocuments];
        if (hasSearchFilter) {
            filteredDocuments = filteredDocuments.filter((document) =>
                document.type.toLowerCase().includes(filterValue.toLowerCase()),
            );
        }

        return filteredDocuments;
    }, [flattenedDocuments, filterValue, hasSearchFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage);

    const items = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = useMemo(() => {
        return [...items].sort((a, b) => {
            const first = a[sortDescriptor.column];
            const second = b[sortDescriptor.column];
            const cmp = first < second ? -1 : first > second ? 1 : 0;

            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    const onNextPage = useCallback(() => {
        if (page < pages) {
            setPage(page + 1);
        }
    }, [page, pages]);

    const onPreviousPage = useCallback(() => {
        if (page > 1) {
            setPage(page - 1);
        }
    }, [page]);

    const onRowsPerPageChange = useCallback((e) => {
        setRowsPerPage(Number(e.target.value));
        setPage(1);
    }, []);

    const onSearchChange = useCallback((value) => {
        if (value) {
            setFilterValue(value);
            setPage(1);
        } else {
            setFilterValue("");
        }
    }, []);

    const onClear = useCallback(() => {
        setFilterValue("");
        setPage(1);
    }, []);

    const handleUpdateSample = () => {
        navigate("/admin/uploadsample");
    };

    const handleAddSubAnalyses = async () => {
        onOpenAddSubAnalisys();
    };

    const topContent = useMemo(() => {
        return (
            <div className="flex flex-col gap-4 p-4">
                <div className="flex items-end justify-between gap-3">
                    <Input
                        isClearable
                        className="w-auto sm:max-w-[44%]"
                        placeholder="Busca por el tipo..."
                        startContent={<FiSearch />}
                        value={filterValue}
                        onClear={() => onClear()}
                        onValueChange={onSearchChange}
                    />
                    <div className="flex gap-3">
                        {(role === "ADMIN" || role === "ANALYST") && (
                            <>
                                <DocumentChecker sample={sample} />
                            </>
                        )}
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
                        {(role === "ADMIN" || role === "ANALYST") && (
                            <>
                                <Button
                                    className="bg-amber-500"
                                    endContent={<FaPlus />}
                                    onPress={() => handleAddSubAnalyses()}
                                >
                                    Agregar
                                </Button>
                            </>
                        )}
                    </div>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-small text-default-400">
                        {flattenedDocuments.length} documentos en total
                    </span>
                    <label className="flex items-center text-small text-default-400">
                        Filas por pagina:
                        <select
                            className="bg-transparent text-small text-default-400 outline-none"
                            onChange={onRowsPerPageChange}
                        >
                            <option value="5">5</option>
                            <option value="10">10</option>
                            <option value="15">15</option>
                        </select>
                    </label>
                </div>
            </div>
        );
    }, [
        onSearchChange,
        filterValue,
        flattenedDocuments.length,
        onClear,
        onRowsPerPageChange,
        visibleColumns,
        handleAddSubAnalyses,
        sample,
        role,
    ]);

    const openConfirmModal = async (action) => {
        setAction(() => action);
        onOpen();
    };

    const renderCell = useCallback(
        (documents, columnKey) => {
            const cellValue = documents[columnKey];
            const format = (data) =>
                new Date(data).toLocaleString("es-CO", {
                    timeZone: "America/Bogota",
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                });

            switch (columnKey) {
                case "createdAt":
                    return format(cellValue);
                case "updatedAt":
                    return format(cellValue);
                case "route":
                    return (
                        <Button
                            onPress={() => handleDownload(cellValue)}
                            isIconOnly
                            className="bg-amber-500 p-2"
                        >
                            <LuFileDown className="size-7" />
                        </Button>
                    );
                case "actions":
                    return (
                        <div className="relative flex items-center gap-2">
                            <Tooltip content="Editar">
                                <span
                                    className="cursor-pointer text-lg text-default-400 active:opacity-50"
                                    onClick={() => handleUpdateSample(sample)}
                                >
                                    <BiEdit />
                                </span>
                            </Tooltip>
                            <Tooltip
                                color="danger"
                                content="Eliminar tipo de analisis"
                            >
                                <span
                                    className="cursor-pointer text-lg text-danger active:opacity-50"
                                    onClick={() => {
                                        if (cellValue.idSubAnalysis) {
                                            setTitle(
                                                "Eliminar tipo de analisis",
                                            );
                                            setDescription(
                                                "Quiere eliminar tipo de analisis ?",
                                            );
                                        } else {
                                            setTitle(
                                                "Eliminar consentimiento informado",
                                            );
                                            setDescription(
                                                "Quiere eliminar el consentimiento informado ?",
                                            );
                                        }

                                        openConfirmModal(() => {
                                            cellValue.idSubAnalysis
                                                ? deleteSubAnalysisAsync()
                                                : deleteInformedConsentAsync();
                                        });
                                    }}
                                >
                                    <FiDelete />
                                </span>
                            </Tooltip>
                        </div>
                    );
                default:
                    return cellValue;
            }
        },
        [handleDownload],
    );

    const bottomContent = useMemo(() => {
        return (
            <div className="flex items-center justify-between px-2 py-2">
                <Pagination
                    isCompact
                    showControls
                    showShadow
                    color="primary"
                    page={page}
                    total={pages}
                    onChange={setPage}
                />
                <div className="hidden w-[30%] justify-end gap-2 sm:flex">
                    <Button
                        isDisabled={pages === 1}
                        size="sm"
                        variant="flat"
                        onPress={onPreviousPage}
                    >
                        Anterior
                    </Button>
                    <Button
                        isDisabled={pages === 1}
                        size="sm"
                        variant="flat"
                        onPress={onNextPage}
                    >
                        Siguiente
                    </Button>
                </div>
            </div>
        );
    }, [page, pages, onNextPage, onPreviousPage]);

    if (!sample) {
        return (
            <p className="text-red-500">
                No se encontró información de la muestra.
            </p>
        );
    }

    return (
        <div className="mx-2 flex flex-col justify-center rounded-xl border-2 bg-white">
            <div className="flex items-center justify-between p-4">
                <Button
                    onPress={() => {
                        navigate("/admin/table/");
                        dispatch(setSelectedSample(null));
                    }}
                    startContent={<TbArrowBackUp />}
                    className="w-fit"
                    color="primary"
                >
                    Regresar
                </Button>

                <h2 className="mb-4 text-2xl font-bold">
                    Documentos de {sample.name}
                </h2>
            </div>
            <Table
                aria-label="Documents data table"
                isHeaderSticky
                bottomContent={bottomContent}
                sortDescriptor={sortDescriptor}
                topContent={topContent}
                onSortChange={setSortDescriptor}
                topContentPlacement="outside"
            >
                <TableHeader
                    columns={headerColumns.filter((column) => {
                        if (column.key === "actions") {
                            return role === "ADMIN" || role === "ANALYST";
                        }
                        return true;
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
                <TableBody
                    emptyContent={"No hay analisis disponibles."}
                    items={sortedItems.length > 0 ? sortedItems : []}
                >
                    {(item) => (
                        <TableRow key={item.type}>
                            {(columnKey) => {
                                if (
                                    columnKey === "actions" &&
                                    role !== "ADMIN" &&
                                    role !== "ANALYST"
                                ) {
                                    return null;
                                }
                                return (
                                    <TableCell>
                                        {renderCell(item, columnKey)}
                                    </TableCell>
                                );
                            }}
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
            {isOpenAddSubAnalisys && (
                <AddSubAnalysesModal
                    isOpen={isOpenAddSubAnalisys}
                    onOpenChange={onOpenChangeAddSubAnalisys}
                    sample={sample}
                />
            )}
        </div>
    );
};

export default DocumentView;

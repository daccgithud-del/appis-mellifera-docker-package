import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Table,
    TableHeader,
    TableBody,
    TableColumn,
    TableRow,
    TableCell,
    Button,
    Input,
    Spinner,
    Dropdown,
    DropdownTrigger,
    Chip,
    User,
    DropdownMenu,
    DropdownItem,
    Pagination,
    Tooltip,
} from "@nextui-org/react";
import { useDispatch, useSelector } from "react-redux";
import {
    clearError,
    resetSucces,
    selectError,
    selectSucces,
} from "../../Redux/auth/authSlice";
import {
    forgotPasswordAsync,
    registerAsync,
} from "../../Redux/auth/authAsyncActions";
import { capitalize } from "./../../utils/utils";
import EditUserModal from "./EditUserModal";
import { ModalError } from "../ui/ModalError";
import { ModalSucces } from "../ui/ModalSucces";
import { FaUserEdit, FaUserTimes } from "react-icons/fa";
import { FaChevronDown, FaPlus } from "react-icons/fa6";
import { GoPasskeyFill } from "react-icons/go";
import { FiSearch } from "react-icons/fi";
import { PiUser } from "react-icons/pi";
import { selectIsLoading, selectUsers } from "../../Redux/user/userSlice";
import {
    deleteUserAsync,
    getUsersAsync,
    updateUserAsync,
} from "../../Redux/user/userAsyncAction";

const INITIAL_VISIBLE_COLUMNS = ["username", "role", "enabled", "actions"];

const columns = [
    { name: "ID", uid: "userId", sortable: true },
    { name: "NOMBRE DE USUARIO", uid: "username", sortable: true },
    { name: "NOMBRE", uid: "name", sortable: true },
    { name: "APELLIDO", uid: "lastName", sortable: true },
    { name: "FECHA DE NACIMIENTO", uid: "birthday", sortable: true },
    { name: "CORREO", uid: "email" },
    { name: "ROL", uid: "role", sortable: true },
    { name: "ESTADO", uid: "enabled", sortable: true },
    { name: "ACCIONES", uid: "actions" },
];

const statusOptions = [
    { name: "Activo", uid: "activo" },
    { name: "Inactivo", uid: "inactivo" },
];

const statusColorMap = {
    activo: "success",
    inactivo: "warning",
};

const TableUsers = () => {
    const users = useSelector(selectUsers);
    const isLoading = useSelector(selectIsLoading);
    const [filterValue, setFilterValue] = useState("");
    const [visibleColumns, setVisibleColumns] = useState(
        new Set(INITIAL_VISIBLE_COLUMNS),
    );
    const [statusFilter, setStatusFilter] = useState("all");
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [sortDescriptor, setSortDescriptor] = useState({
        column: "username",
        direction: "ascending",
    });
    const [page, setPage] = useState(1);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const dispatch = useDispatch();
    const error = useSelector(selectError);
    const succes = useSelector(selectSucces);

    const hasSearchFilter = Boolean(filterValue);
    
    useEffect(() => {
        fetchUsers();
    }, []);
    
    const fetchUsers = async () => {
        dispatch(getUsersAsync());
    };
    
    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) =>
            Array.from(visibleColumns).includes(column.uid),
        );
    }, [visibleColumns]);

    const filteredItems = useMemo(() => {
        let filteredUsers = [...users];
        if (hasSearchFilter) {
            filteredUsers = filteredUsers.filter((user) =>
                user.name.toLowerCase().includes(filterValue.toLowerCase()),
            );
        }
        if (statusFilter !== "all") {
            filteredUsers = filteredUsers.filter((user) => {
                const userStatus = user.enabled ? "activo" : "inactivo";
                return userStatus === statusFilter;
            });
        }

        return filteredUsers;
    }, [users, filterValue, statusFilter, hasSearchFilter]);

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

    const deleteUser = async (id) => {
        await dispatch(deleteUserAsync(id));
        await fetchUsers();
    };

    const renderCell = useCallback((user, columnKey) => {
        const cellValue = user[columnKey];

        switch (columnKey) {
            case "username":
                return <User avatarProps={PiUser} name={cellValue} />;
            case "role":
                return (
                    <div className="flex flex-col">
                        <p className="text-bold text-small capitalize">
                            {cellValue}
                        </p>
                    </div>
                );
            case "enabled":
                return (
                    <Chip
                        className="capitalize"
                        color={
                            statusColorMap[cellValue ? "activo" : "inactivo"]
                        }
                        size="sm"
                        variant="flat"
                    >
                        {cellValue ? "activo" : "inactivo"}
                    </Chip>
                );
            case "actions":
                return (
                    <div className="relative flex items-center justify-evenly">
                        <Tooltip
                            color="primary"
                            content="Restablecer contraseña"
                        >
                            <Button
                                isIconOnly
                                className="text-2xl text-blue-500"
                                variant="faded"
                                aria-label="Restablecer contraseña"
                                onPress={() => {
                                    dispatch(forgotPasswordAsync(user));
                                }}
                            >
                                <GoPasskeyFill />
                            </Button>
                        </Tooltip>
                        <Tooltip color="primary" content="Editar usuario">
                            <Button
                                isIconOnly
                                className="text-2xl text-primary"
                                variant="faded"
                                aria-label="Editar usuario"
                                onPress={() => {
                                    setSelectedUser(user);
                                    setIsEditModalOpen(true);
                                }}
                            >
                                <FaUserEdit />
                            </Button>
                        </Tooltip>
                        <Tooltip color="warning" content="Eliminar usuario">
                            <Button
                                isIconOnly
                                className="text-2xl text-amber-500"
                                variant="faded"
                                aria-label="Eliminar usuario"
                                onPress={() => deleteUser(user.userId)}
                            >
                                <FaUserTimes />
                            </Button>
                        </Tooltip>
                    </div>
                );
            default:
                return cellValue;
        }
    }, [deleteUser, dispatch]);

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

    const topContent = useMemo(() => {
        return (
            <div className="flex flex-col gap-4">
                <div className="flex items-end justify-between gap-3">
                    <Input
                        isClearable
                        className="w-auto sm:max-w-[44%]"
                        placeholder="Busca por el nombre..."
                        startContent={<FiSearch />}
                        value={filterValue}
                        onClear={() => onClear()}
                        onValueChange={onSearchChange}
                    />
                    <div className="flex gap-3">
                        <Dropdown>
                            <DropdownTrigger className="hidden sm:flex">
                                <Button
                                    endContent={
                                        <FaChevronDown className="text-small" />
                                    }
                                    variant="flat"
                                >
                                    Estado
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu
                                disallowEmptySelection
                                aria-label="Columnas de la tabla"
                                closeOnSelect={false}
                                selectionMode="multiple"
                                onSelectionChange={(keys) => {
                                    const selectedValue =
                                        Array.from(keys).length === 2
                                            ? "all"
                                            : Array.from(keys).toString();
                                    setStatusFilter(selectedValue);
                                }}
                            >
                                {statusOptions.map((status) => (
                                    <DropdownItem
                                        key={status.uid}
                                        className="capitalize"
                                    >
                                        {status.name}
                                    </DropdownItem>
                                ))}
                            </DropdownMenu>
                        </Dropdown>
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
                                        key={column.uid}
                                        className="capitalize"
                                    >
                                        {capitalize(column.name)}
                                    </DropdownItem>
                                ))}
                            </DropdownMenu>
                        </Dropdown>
                        <Button
                            className="bg-amber-500"
                            endContent={<FaPlus />}
                            onPress={() => {
                                setIsAddModalOpen(true);
                            }}
                        >
                            Agregar
                        </Button>
                    </div>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-small text-default-400">
                        {users.length} usuarios en total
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
        filterValue,
        visibleColumns,
        onRowsPerPageChange,
        users.length,
        onSearchChange,
        onClear
    ]);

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

    const handleUpdateUser = async (updatedUser) => {
        try {
            // Incluir siempre el `userId`
            const payload = {
                id: updatedUser.userId,
                ...updatedUser,
            };

            await dispatch(updateUserAsync(payload));

            // Recargar la tabla
            await fetchUsers();
        } finally {
            setIsEditModalOpen(false);
        }
    };

    const handleAddUser = async (AddUser) => {
        dispatch(registerAsync(AddUser));
        setIsAddModalOpen(false);
    };

    useEffect(() => {
        const modal = document.getElementById("error");

        if (error && modal) {
            modal.showModal(); // Mostrar el modal

            // Escuchar el evento 'close' para limpiar el error cuando se cierre el modal
            const handleClose = () => {
                dispatch(clearError()); // Limpiar el error en Redux
            };

            modal.addEventListener("close", handleClose);

            // Limpiar el listener cuando el componente se desmonta o cuando el error cambia
            return () => {
                modal.removeEventListener("close", handleClose);
            };
        }
    }, [error, dispatch]);

    useEffect(() => {
        const modal = document.getElementById("succes");

        const closeModalHandler = () => {
            // Restablecer succes
            dispatch(resetSucces());
        };

        if (succes) {
            // Mostrar el modal
            modal.showModal();
            fetchUsers();
            // Escuchar el evento 'close' del modal
            modal.addEventListener("close", closeModalHandler);
        }
    }, [succes, dispatch, fetchUsers]);

    return (
        <>
            <Table
                aria-label="Tabla de usuarios"
                isHeaderSticky
                bottomContent={bottomContent}
                sortDescriptor={sortDescriptor}
                topContent={topContent}
                onSortChange={setSortDescriptor}
                className="my-3"
                topContentPlacement="outside"
                bottomContentPlacement="outside"
            >
                <TableHeader columns={headerColumns}>
                    {(column) => (
                        <TableColumn
                            key={column.uid}
                            align={
                                column.uid === "actions" ? "center" : "start"
                            }
                            allowsSorting={column.sortable}
                        >
                            {column.name}
                        </TableColumn>
                    )}
                </TableHeader>
                <TableBody
                    emptyContent={"No hay usuarios"}
                    items={sortedItems.length > 0 ? sortedItems : []}
                    isLoading={isLoading}
                    loadingContent={<Spinner label="Cargando..." />}
                >
                    {(item) => (
                        <TableRow key={item.userId}>
                            {(columnKey) => (
                                <TableCell>
                                    {renderCell(item, columnKey)}
                                </TableCell>
                            )}
                        </TableRow>
                    )}
                </TableBody>
            </Table>
            <EditUserModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSave={handleAddUser}
                title={"Agregar usuario"}
                accion={"Agregar"}
            />
            <EditUserModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                user={selectedUser}
                onSave={handleUpdateUser}
                title={"Editar usuario"}
                accion={"Editar"}
            />
            {error && <ModalError id="error" error={error} />}
            {succes && <ModalSucces id="succes" title={"Operación exitosa"} />}
        </>
    );
};

export default TableUsers;

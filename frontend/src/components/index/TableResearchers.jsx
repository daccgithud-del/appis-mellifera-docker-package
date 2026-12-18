import React from "react";
import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    User,
    Tooltip,
    Button,
} from "@heroui/react";
import { CgPhone } from "react-icons/cg";

const columns = [
    { name: "Nombre", uid: "name" },
    { name: "Rol", uid: "role" },
    { name: "Teléfono", uid: "phone" },
];

const users = [
    {
        id: 1,
        name: "Tony Reichert",
        role: "CEO",
        team: "Gestión",
        email: "tony.reichert@example.com",
        phone: "+573003001000",
        avatar: "https://i.pravatar.cc/150?u=a042581f4e29026024d",
    },
    {
        id: 2,
        name: "Zoey Lang",
        role: "Líder Técnico",
        team: "Desarrollo",
        email: "zoey.lang@example.com",
        phone: "+573003001001",
        avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704d",
    },
    {
        id: 3,
        name: "Liam Nguyen",
        role: "Desarrollador",
        team: "Frontend",
        email: "liam.nguyen@example.com",
        phone: "+573003001002",
        avatar: "https://i.pravatar.cc/150?u=a042581f4e29026333d",
    },
    {
        id: 4,
        name: "Sofía Martínez",
        role: "Diseñadora UX/UI",
        team: "Diseño",
        email: "sofia.martinez@example.com",
        phone: "+573003001003",
        avatar: "https://i.pravatar.cc/150?u=a042581f4e29026444d",
    },
    {
        id: 5,
        name: "Carlos Méndez",
        role: "QA Tester",
        team: "Calidad",
        email: "carlos.mendez@example.com",
        phone: "+573003001004",
        avatar: "https://i.pravatar.cc/150?u=a042581f4e29026555d",
    },
    
];

export default function TableResearchers() {
    const renderCell = React.useCallback((user, columnKey) => {
        switch (columnKey) {
            case "name":
                return (
                    <User
                        avatarProps={{ radius: "lg", src: user.avatar }}
                        description={user.email}
                        name={user.name}
                    />
                );
            case "role":
                return (
                    <div className="flex flex-col">
                        <p className="text-bold text-sm capitalize">
                            {user.role}
                        </p>
                        <p className="text-sm text-default-400">{user.team}</p>
                    </div>
                );
            case "phone":
                return (
                    <a
                        href={`tel:${user.phone}`}
                        className="text-blue-500 hover:underline"
                    >
                        {user.phone}
                    </a>
                );
            default:
                return user[columnKey];
        }
    }, []);

    return (
        <Table aria-label="Tabla de investigadores" className="mt-4 ">
            <TableHeader columns={columns}>
                {(column) => (
                    <TableColumn key={column.uid}>{column.name}</TableColumn>
                )}
            </TableHeader>
            <TableBody items={users}>
                {(item) => (
                    <TableRow key={item.id}>
                        {(columnKey) => (
                            <TableCell>{renderCell(item, columnKey)}</TableCell>
                        )}
                    </TableRow>
                )}
            </TableBody>
        </Table>
    );
}

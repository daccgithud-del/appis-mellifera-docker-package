import { TiThMenu } from "react-icons/ti";
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerBody,
} from "@heroui/drawer";
import { useDisclosure } from "@heroui/modal";
import { Button } from "@heroui/react";
import { SidebarContent } from "./SidebarContent";

/**
 * Esta función representa el componente de la barra lateral de una aplicación.
 * Representa un menú de barra lateral basado en el rol del usuario y las rutas definidas.
 *
 * @returns {JSX.Element}: el componente de la barra lateral con los elementos del menú.
 */
export default function Sidebar() {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    return (
        <>
            {/* 📌 Sidebar fijo en pantallas grandes */}
            <aside className="hidden lg:block lg:fixed lg:left-0 lg:top-0 lg:z-40 lg:h-full overflow-y-auto lg:bg-sidebar-apismellifera lg:bg-cover lg:bg-center lg:text-white lg:transition-transform lg:duration-300 lg:w-1/5 lg:translate-x-0">
                <SidebarContent />
            </aside>

            {/* 📌 Botón Hamburguesa (Solo en móviles) */}
            <Button
                isIconOnly
                aria-label="Menu"
                className="absolute left-2 top-2 z-50 rounded-md bg-zinc-800 p-2 text-white lg:hidden"
                onPress={onOpen}
            >
                <TiThMenu className="size-6" />
            </Button>

            {/* 📌 Drawer (Solo en móviles) */}
            <Drawer
                isOpen={isOpen}
                size="xs"
                placement="left"
                onOpenChange={onOpenChange}
                className="bg-sidebar-apismellifera bg-cover bg-center text-white transition-transform duration-300 lg:hidden"
            >
                <DrawerContent>
                    {(onClose) => (
                        <>
                            <DrawerHeader className="m-1" />
                            <DrawerBody>
                                <SidebarContent onClose={onClose} />
                            </DrawerBody>
                        </>
                    )}
                </DrawerContent>
            </Drawer>
        </>
    );
}
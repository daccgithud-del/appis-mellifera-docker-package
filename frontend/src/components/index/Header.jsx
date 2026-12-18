import {
    Button,
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerHeader,
    useDisclosure,
} from "@heroui/react";
import { appisLetra } from "../../assets/img";
import HeaderContent from "./HeaderContent";
import { TiThMenu } from "react-icons/ti";
import { nav } from "framer-motion/client";

export default function Header({ activeSection }) {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    return (
        <header className="bg-header-apismellifera flex flex-wrap items-center justify-center gap-7 border-b-2 border-amber-600 bg-white bg-cover p-3">
            <a href="#">
                <img
                    src={appisLetra}
                    alt="Appis"
                    className="ml-2 max-h-16  cursor-pointer rounded-lg bg-white p-1 transition duration-300 hover:shadow-lg hover:shadow-amber-500"
                />
            </a>
            <b className="grow sm:grow-0"/>
            {/* 🔳 Menú navegación en pantallas grandes */}
            <nav className="hidden grow flex-col justify-center lg:justify-end items-center gap-7 sm:flex md:flex-row">
                <HeaderContent activeSection={activeSection} />
                <a
                    href="/auth"
                    className="h-fit w-fit whitespace-nowrap rounded-xl bg-warning p-2 text-center text-lg font-bold text-white shadow-lg shadow-warning-700 duration-400 hover:scale-105 hover:bg-warning-500 hover:text-xl focus:bg-warning-500"
                >
                    Iniciar sesión
                </a>
            </nav>

            <Button
                isIconOnly
                aria-label="Menu"
                className="bg-yellow-500 text-white shadow-sm shadow-amber-500/50 sm:hidden"
                onPress={onOpen}
            >
                <TiThMenu className="size-6" />
            </Button>

            <Drawer
                isOpen={isOpen}
                placement="left"
                onOpenChange={onOpenChange}
                className="bg-sidebar-apismellifera bg-cover bg-center text-white"
            >
                <DrawerContent>
                    {(onClose) => (
                        <>
                            <DrawerHeader>
                                <h2 className="text-xl font-semibold">Menú</h2>
                            </DrawerHeader>
                            <DrawerBody
                                as={nav}
                                className="flex flex-col space-y-4 p-4"
                            >
                                <HeaderContent
                                    onClose={onClose}
                                    activeSection={activeSection}
                                />

                                <a
                                    href="/auth"
                                    className="mx-auto h-fit w-fit whitespace-nowrap rounded-xl bg-warning p-2 text-center text-lg font-bold text-white shadow-lg shadow-warning-700 duration-400 hover:scale-105 hover:bg-warning-500 hover:text-xl focus:bg-warning-500"
                                >
                                    Iniciar sesión
                                </a>
                            </DrawerBody>
                        </>
                    )}
                </DrawerContent>
            </Drawer>
        </header>
    );
}

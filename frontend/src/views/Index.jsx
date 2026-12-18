import { Card, CardBody, CardHeader, Image } from "@heroui/react";
import { AppisIcon, ISER, UniAmazonia, UniQuindio } from "../assets/img";
import Header from "../components/index/Header";
import Footer from "./../components/Footer";
import { useRef } from "react";
import { useActiveSection } from "../hooks/useActiveSection";
import ContactForm from "./../components/index/ContactForm";
import TableResearchers from "../components/index/TableResearchers";

export default function Index() {
    const news = [
        {
            title: "Flor de Miel",
            description: "Una colección de flores exóticas para abejas.",
            img: "https://dummyimage.com/400x300/cccccc/555555&text=400x300",
        },
        {
            title: "Apicultura Moderna",
            description: "Tecnología avanzada para la producción de miel.",
            img: "https://dummyimage.com/400x300/cccccc/555555&text=400x300",
        },
        {
            title: "Miel Orgánica",
            description: "Miel pura recolectada de colmenas naturales.",
            img: "https://dummyimage.com/400x300/cccccc/555555&text=400x300",
        },
        {
            title: "Abejas en Acción",
            description: "Estudios de campo sobre la polinización.",
            img: "https://dummyimage.com/400x300/cccccc/555555&text=400x300",
        },
        {
            title: "Jardín Apícola",
            description: "Plantas ideales para atraer abejas.",
            img: "https://dummyimage.com/400x300/cccccc/555555&text=400x300",
        },
        {
            title: "Cosecha de Miel",
            description: "Proceso artesanal de extracción de miel.",
            img: "https://dummyimage.com/400x300/cccccc/555555&text=400x300",
        },
        {
            title: "Cuidado de Abejas",
            description: "Guía básica para nuevos apicultores.",
            img: "https://dummyimage.com/400x300/cccccc/555555&text=400x300",
        },
        {
            title: "Investigación Apícola",
            description: "Avances científicos en genética de abejas.",
            img: "https://dummyimage.com/400x300/cccccc/555555&text=400x300",
        },
        {
            title: "Educación Ambiental",
            description:
                "Campañas educativas sobre la importancia de las abejas.",
            img: "https://dummyimage.com/400x300/cccccc/555555&text=400x300",
        },
        {
            title: "Protección de Polinizadores",
            description: "Iniciativas para preservar especies polinizadoras.",
            img: "https://dummyimage.com/400x300/cccccc/555555&text=400x300",
        },
    ];

    const teams = [
        {
            img: "https://dummyimage.com/400x300/cccccc/555555&text=400x300",
            title: "Flor de Miel",
            description: "Una colección de flores exóticas para abejas.",
            institutionImg: ISER,
        },
        {
            img: "https://dummyimage.com/400x300/cccccc/555555&text=400x300",
            title: "Apicultura Moderna",
            description: "Tecnología avanzada para la producción de miel.",
            institutionImg: UniQuindio,
        },
        {
            img: "https://dummyimage.com/400x300/cccccc/555555&text=400x300",
            title: "Miel Orgánica",
            description: "Miel pura recolectada de colmenas naturales.",
            institutionImg: UniAmazonia,
        },
    ];

    const scrollRef = useRef(null);
    const activeSection = useActiveSection(
        ["news", "teams", "researchers", "collaborators", "form"],
        scrollRef,
    );

    return (
        <div className="flex h-screen max-w-[100vw] flex-col ">
            <Header activeSection={activeSection} />
            <div className="flex-1 overflow-y-scroll" ref={scrollRef}>
                <main className="flex grow flex-col border-b-2 ">
                    <section className="flex min-h-screen flex-col items-center justify-center sm:flex-row">
                        <div className="flex flex-col items-center justify-center text-center sm:mr-10">
                            <h1 className="text-4xl font-bold">
                                Bienvenido a la página de inicio
                            </h1>
                            <p className="mt-4 text-lg">
                                Esta es una demostración de la página de inicio.
                            </p>
                        </div>
                        <img
                            src={AppisIcon}
                            alt="Icono de appis"
                            className="h-auto max-h-80 p-5"
                        />
                    </section>
                    <section
                        id="teams"
                        className="bg-index-apismellifera border-t-2 bg-cover p-5"
                    >
                        <h2 className="pt-2 text-2xl font-extrabold text-yellow-500 drop-shadow-lg sm:text-3xl md:text-4xl lg:text-5xl">
                            Equipos
                        </h2>
                        <div className="flex w-full flex-col px-4 py-6 md:flex-row gap-12">
                            {teams.map((item, index) => (
                                <div
                                    className="flex flex-col basis-1/3 items-center justify-center mx-10 sm:mx-20 md:mx-0"
                                    key={index}
                                >
                                    <Card
                                        className="rounded-none border-none bg-gray-200 w-full"
                                    >
                                        <CardHeader className="w-full">
                                            <img
                                                className="h-40 w-full rounded-3xl bg-amber-300 object-cover"
                                                src=""
                                                alt={item.title}
                                            />
                                        </CardHeader>
                                        <CardBody className="pt-0">
                                            <h3 className="text-lg font-bold">
                                                {item.title}
                                            </h3>
                                            <p className="text-sm text-gray-600">
                                                {item.description}
                                            </p>
                                        </CardBody>
                                    </Card>
                                    <div className="mt-8 flex w-full justify-center rounded-xl bg-gray-200">
                                        <img
                                            className="m-2 h-20"
                                            src={item.institutionImg}
                                            alt={item.title}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                    <section id="news" className="border-t-2 p-5">
                        <h2 className="text-2xl font-extrabold text-yellow-500 drop-shadow-lg sm:text-3xl md:text-4xl lg:text-5xl">
                            Noticias
                        </h2>
                        <div className="w-full snap-x scroll-pl-6 overflow-x-auto">
                            <div className="flex w-max gap-6 px-4 py-6">
                                {news.map((item, index) => (
                                    <Card
                                        key={index}
                                        className="min-w-[250px] max-w-[250px] snap-start shadow-md transition-shadow hover:shadow-amber-500/50"
                                        radius="lg"
                                        isPressable
                                    >
                                        <CardHeader className="p-0">
                                            <Image
                                                removeWrapper
                                                className="h-40 w-full rounded-t-lg object-cover"
                                                src={item.img}
                                                alt={item.title}
                                            />
                                        </CardHeader>
                                        <CardBody>
                                            <h3 className="text-lg font-bold">
                                                {item.title}
                                            </h3>
                                            <p className="text-sm text-gray-600">
                                                {item.description}
                                            </p>
                                        </CardBody>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </section>
                    <section id="researchers" className="border-t-2 p-5">
                        <h2 className="text-2xl font-extrabold text-yellow-500 drop-shadow-lg sm:text-3xl md:text-4xl lg:text-5xl">
                            Investigadores
                        </h2>
                        <TableResearchers />
                    </section>
                    <section id="collaborators" className="border-t-2 p-5">
                        <h2 className="text-2xl font-extrabold text-yellow-500 drop-shadow-lg sm:text-3xl md:text-4xl lg:text-5xl">
                            Colaboradores
                        </h2>
                        <TableResearchers />
                    </section>
                    <section id="form" className="border-t-2 bg-yellow-50 p-5">
                        <ContactForm />
                    </section>
                </main>
                <Footer />
            </div>
        </div>
    );
}

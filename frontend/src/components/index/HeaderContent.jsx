const sections = ["teams", "researchers", "collaborators", "form"];

const sectionNames = {
    teams: "Equipos",
    researchers: "Investigadores",
    collaborators: "Colaboradores",
    form: "Registrate",
};

export default function HeaderContent({ onClose, activeSection }) {
    return (
        <>
            <ul className="flex flex-col sm:flex-row sm:flex-wrap sm:justify-center md:justify-end items-center gap-7 lg:gap-2 font-semibold text-amber-600">
                {sections.map((id) => (
                    <li key={id} >
                        <a
                            onClick={onClose}
                            href={`#${id}`}
                            className={`w-fit rounded-lg bg-white px-4 py-2 duration-700 ease-soft-spring hover:scale-105 hover:font-bold hover:shadow-lg hover:shadow-amber-500/90 ${activeSection === id ? "scale-105 font-bold shadow-lg shadow-amber-500/90" : ""}`}
                        >
                            {sectionNames[id] || id}
                        </a>
                    </li>
                ))}
            </ul>
        </>
    );
}

import { useEffect, useState } from "react";

export function useActiveSection(sectionIds = [], scrollRef) {
    const [activeSection, setActiveSection] = useState("");

    useEffect(() => {
        const container = scrollRef?.current || window;

        function onScroll() {
            const scrollPos =
                (scrollRef?.current?.scrollTop ?? window.scrollY) +
                window.innerHeight / 3;

            for (let i = sectionIds.length - 1; i >= 0; i--) {
                const section = document.getElementById(sectionIds[i]);
                if (section) {
                    const offsetTop = section.offsetTop;
                    if (scrollPos >= offsetTop) {
                        setActiveSection(sectionIds[i]);
                        return;
                    }
                }
            }

            setActiveSection("");
        }

        container.addEventListener("scroll", onScroll);
        onScroll();

        return () => window.removeEventListener("scroll", onScroll);
    }, [sectionIds, scrollRef]);

    return activeSection;
}

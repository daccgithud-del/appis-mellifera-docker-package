const { heroui } = require("@heroui/theme");
/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "./node_modules/react-tailwindcss-datepicker/dist/index.esm.{js,ts}",
        "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            backgroundImage: {
                "sidebar-apismellifera":
                    "url('/assets/img/imagenesmejoradas/apis-03-03.jpg')",
                "auth-apismellifera":
                    "url('/assets/img/imagenesmejoradas/apis-03-02.jpg')",
                "header-apismellifera":
                    "url('/assets/img/imagenesmejoradas/apis-04-04.jpg')",
                "index-apismellifera":
                    "url('/assets/img/appisIndex.png')",
            },
            fontFamily: {
                arial: ["Arial", "sans-serif"],
            },
        },
    },
    plugins: [require("daisyui"), heroui()],
    daisyui: {
        darkTheme: "light",
    },
    darkMode:"selector",
};

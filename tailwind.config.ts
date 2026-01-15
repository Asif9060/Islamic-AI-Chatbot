import type { Config } from "tailwindcss";

const config: Config = {
   content: ["./src/**/*.{ts,tsx}"],
   theme: {
      extend: {
         colors: {
            bg: {
               DEFAULT: "#0B1220",
               soft: "#0F1930",
            },
            panel: {
               DEFAULT: "#111C33",
               border: "#1B2A4B",
            },
         },
      },
   },
   plugins: [],
};

export default config;

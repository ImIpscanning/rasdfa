import packageJson from "../../package.json";

const currentYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: "ARTEX",
  version: packageJson.version,
  copyright: `© ${currentYear}, ARTEX.`,
  meta: {
    title: "ARTEX — Panel de evaluación de seguridad",
    description: "Panel de ARTEX para la gestión de evaluaciones de seguridad",
  },
};

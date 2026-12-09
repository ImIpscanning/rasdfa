# ARTEX — Información en español

> **Estado de la traducción:** parcial. Los textos generales de numerosas pantallas están traducidos al español en la rama `main`. Persisten elementos en chino o inglés en módulos técnicos especializados y documentación original. No se debe considerar una localización completa al 100 %.

## ¿Qué es ARTEX?

ARTEX es un proyecto de código abierto que combina un backend desarrollado en **Go**, una interfaz web con **Next.js** y almacenamiento en **PostgreSQL**. Integra componentes de modelos de lenguaje (LLM), gestión de tareas, visualización de activos, registros y revisión de resultados, orientados al estudio de conceptos de seguridad informática en entornos controlados.

El repositorio es una adaptación del proyecto original [Autumn-27/ARTEX](https://github.com/Autumn-27/ARTEX). Puedes consultar la descripción y los antecedentes completos en el [README original](README.md).

## Componentes principales

- **Interfaz web:** acceso, panel principal, preferencias, navegación y vistas de información.
- **Servidor:** servicios y API desarrollados en Go.
- **Persistencia:** almacenamiento en PostgreSQL.
- **Configuración y registros:** preferencias de la aplicación, diagnóstico y eventos.
- **Documentación:** información del proyecto, cambios, arquitectura y desarrollo.

## Traducción al español

Se han traducido los textos generales de la interfaz relacionados con:

- Menú de navegación y buscador.
- Inicio de sesión, configuración inicial y cambio de contraseña.
- Condiciones de uso visibles durante el acceso.
- Configuración de apariencia (temas, diseño, fuentes y barra lateral).
- Mensajes de página no encontrada, ayudas y avisos de actualización.
- Panel general, estados, fechas y estadísticas.
- Listados de tareas, activos y hallazgos, filtros, paginación y exportación.
- Conversaciones y paneles generales de información.
- Revisiones de hallazgos, enlaces a evidencias y visualización de registros.
- Configuración general de modelos y algunos formularios de administración.

**Importante:** los identificadores, comandos, rutas, formatos, claves técnicas y cadenas internas que intervienen en el funcionamiento se mantienen intactos. No se han traducido por completo los módulos especializados de ejecución, las instrucciones operativas ni todas las guías técnicas. La comprobación de tipos de TypeScript se realizó correctamente para los cambios revisados; esto no sustituye las pruebas funcionales.

## Licencia

ARTEX se distribuye bajo la **GNU Affero General Public License v3.0 (AGPL-3.0)**. El archivo [LICENSE](LICENSE) contiene la licencia original y **no se ha modificado**. Esta traducción es informativa y no reemplaza los términos legales originales.

## Uso responsable

La documentación original limita el uso del proyecto al aprendizaje, la investigación del código y las verificaciones en entornos locales aislados. Prohíbe expresamente su uso contra sitios web, servicios o sistemas conectados reales, así como para actividades intrusivas o destructivas. Respeta las condiciones y las leyes aplicables.

## Archivos originales

- [README.md](README.md): descripción original del repositorio.
- [README-FORK.md](README-FORK.md): cambios de esta adaptación.
- [CHANGELOG.md](CHANGELOG.md): historial de cambios.
- [ROADMAP.md](ROADMAP.md): plan de evolución del proyecto.

> Los nombres de comandos, claves de configuración, rutas, API y archivos no deben traducirse, porque forman parte del funcionamiento técnico de la aplicación.

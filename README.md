# UMBRAL

*Cada decisión deja huella.*

Simulador en español de decisiones de seguridad de la información y riesgo operacional. Los expedientes son ficticios. Cada ruta termina con un análisis de lo que ocurrió, los riesgos pendientes y una lección para otra ocasión.

## Primera versión

El expediente **Un acceso para ayer** pone al usuario a cargo de una solicitud urgente en Nexo Servicios. El perfil solicitado permite consultar y exportar información. Tiene once desenlaces posibles. El segundo expediente, **Una actualización pendiente**, incluye nueve desenlaces sobre verificación y reporte de correos sospechosos. Cada partida toma de una a tres decisiones.

- **Aprendizaje** incluye pistas opcionales y explicaciones de los conceptos.
- **Práctica** presenta las mismas decisiones sin ayudas durante el recorrido.

La pestaña conserva la partida en curso y el último resultado mediante `sessionStorage`. Si el navegador bloquea ese almacenamiento, la partida continúa en memoria hasta recargar. No se requieren cuentas ni servicios externos. El expediente «Control omitido» es un adelanto.

## Desarrollo

Usa Node.js 22.18 o posterior y npm. Ejecuta `npm ci` y luego `npm run dev`. Vite mostrará la dirección local.

| Comando | Función |
| --- | --- |
| `npm test` | Recorre las rutas del expediente y valida sus desenlaces |
| `npm run build` | Comprueba los tipos y genera la aplicación estática en `dist/` |
| `npm run offline` | Genera `dist-offline/index.html` para abrir el simulador sin conexión |
| `npm run preview` | Sirve la compilación local para revisarla |

## Estructura

Las historias y sus transiciones están en [src/case.ts](src/case.ts) y [src/email.ts](src/email.ts). Cada alternativa apunta a otra escena o a un análisis final. [src/main.tsx](src/main.tsx) contiene las vistas en React y la gestión de la sesión. [src/style.css](src/style.css) y [src/archivo](src/archivo) reúnen los estilos y los recursos editoriales.

La interfaz usa Source Serif 4 y los iconos de Lucide. Los recursos visuales proceden de los bocetos generados para UMBRAL.

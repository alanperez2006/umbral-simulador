# UMBRAL

*Cada decisión deja huella.*

Simulador en español de decisiones de seguridad de la información y riesgo operacional. Los expedientes son ficticios. Cada ruta termina con un análisis de lo que ocurrió, los riesgos pendientes y una lección para otra ocasión.

## Expedientes

| Caso | Tema |
| --- | --- |
| 01 · Un acceso para ayer | Permisos efectivos, continuidad y revisión de registros de auditoría |
| 02 · Una actualización pendiente | Correo sospechoso, contención de cuentas y protección de pagos |
| 03 · El control que no llegó al cierre | Revisión semanal, conciliación y continuidad del control |
| 04 · El último turno del muelle | Continuidad manual, autorización de turnos y recuperación del servicio |

Cada investigación tiene cinco etapas y al menos dos documentos por etapa. Las decisiones cambian la evidencia que se presenta y el análisis final. Los documentos del caso de correo son simulados y carecen de enlaces activos.

- **Aprendizaje** incluye pistas opcionales y explicaciones de los conceptos.
- **Práctica** presenta las mismas decisiones sin ayudas durante el recorrido.

## Mi progreso

El archivo de aprendizaje muestra el avance, los intentos terminados y la última lección de cada expediente. Cada caso suma una sola vez al porcentaje, aunque lo repitas en ambos modos. Puedes retomar una partida pendiente, filtrar por expediente y modo, y abrir cada intento para revisar tus decisiones y su resultado.

El navegador conserva el historial y una partida en curso en `localStorage`. La pestaña recuerda la pantalla en `sessionStorage`. Las partidas y los resultados anteriores conservan la edición que se jugó, incluidas las copias de progreso. Una partida nueva o repetida abre la investigación ampliada. Si el almacenamiento está bloqueado, puedes seguir jugando en memoria y exportar antes de salir.

**Exportar progreso** descarga una copia JSON. Guárdala antes de cambiar de dispositivo, navegador, dirección web o ubicación del HTML sin conexión. **Importar progreso** valida el archivo y pide confirmación antes de reemplazar el historial y la partida. No se requieren cuentas ni servicios externos.

## Desarrollo

Usa Node.js 22.18 o posterior y npm. Ejecuta `npm ci` y luego `npm run dev`. Vite mostrará la dirección local.

| Comando | Función |
| --- | --- |
| `npm test` | Comprueba las 972 combinaciones de la edición ampliada y las 29 rutas originales |
| `npm run build` | Comprueba los tipos y genera la aplicación estática en `dist/` |
| `npm run offline` | Genera `dist-offline/index.html` para abrir el simulador sin conexión |
| `npm run preview` | Sirve la compilación local para revisarla |

## Estructura

Los guiones ampliados y sus evidencias viven en [src/investigaciones](src/investigaciones). El motor reconstruye el recorrido a partir de la edición y las decisiones guardadas. [src/case.ts](src/case.ts) conserva las rutas originales que aún se pueden reanudar y consultar. [src/main.tsx](src/main.tsx) coordina las vistas en React. [src/ProgressPage.tsx](src/ProgressPage.tsx) muestra el historial y [src/progress.ts](src/progress.ts) valida y recupera las partidas. [src/style.css](src/style.css) y [src/archivo](src/archivo) reúnen los estilos y los recursos editoriales.

La interfaz usa Source Serif 4 y los iconos de Lucide. Los recursos visuales proceden de los bocetos generados para UMBRAL.

## Verificación de expedientes

Al ejecutar `npm run build` o `npm run offline` se comprueban primero las rutas de todos los expedientes. Si falta un caso en la lista de resultados esperados o una decisión conduce a un resultado distinto, se detiene la compilación.

Para la revisión completa, después de `npm ci` instala Chromium con `npx playwright install chromium` una vez y ejecuta `npm run verify`. Si ya tienes un ejecutable compatible, puedes indicar su ruta en la variable de entorno `CHROMIUM_PATH`.

La revisión completa genera las versiones web y sin conexión. Playwright abre el HTML sin red y recorre al menos cuatro rutas de cada caso en ambos modos con anchos de 390 y 1440 píxeles. Comprueba las ayudas, la información del expediente, las decisiones, los resultados y la recuperación de la sesión. También termina varios casos seguidos para detectar si el filtro **Completados** o **Mi progreso** pierde resultados. Comprueba la reanudación en otra pestaña y la exportación, cancelación e importación de copias del historial.

GitHub Actions ejecuta la misma revisión al subir cambios o abrir y actualizar una solicitud de incorporación. La revisión editorial y visual de cada nuevo guion se detalla en [AGENTS.md](AGENTS.md).

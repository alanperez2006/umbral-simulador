# UMBRAL

*Cada decisión deja huella.*

Simulador en español de decisiones de seguridad de la información y riesgo operacional. Los expedientes son ficticios. Cada ruta termina con un análisis de lo que ocurrió, los riesgos pendientes y una lección para otra ocasión.

## Expedientes

| Caso | Tema | Desenlaces |
| --- | --- | --- |
| 01 · Un acceso para ayer | Permisos para consultar y exportar información de clientes | 11 |
| 02 · Una actualización pendiente | Verificación de un correo sospechoso y respuesta ante una posible exposición de credenciales | 9 |
| 03 · El control que no llegó al cierre | Revisión semanal de pagos, evidencia de ejecución y validación de posibles duplicados | 9 |

Cada recorrido toma de una a tres decisiones. El segundo caso simula la interacción con un correo sin abrir enlaces ni recoger credenciales. En el tercero, la ejecución tardía de la revisión y la resolución de las alertas tienen estados independientes.

- **Aprendizaje** incluye pistas opcionales y explicaciones de los conceptos.
- **Práctica** presenta las mismas decisiones sin ayudas durante el recorrido.

## Mi progreso

El archivo de aprendizaje muestra el avance, los intentos terminados y la última lección de cada expediente. Cada caso suma una sola vez al porcentaje, aunque lo repitas en ambos modos. Puedes retomar una partida pendiente, filtrar por expediente y modo, y abrir cada intento para revisar tus decisiones y su resultado.

El navegador conserva el historial y una partida en curso en `localStorage`. La pestaña recuerda la pantalla en `sessionStorage`. Si aún existe una sesión de la versión anterior en esa pestaña, se recuperan sus resultados disponibles sin inventar fechas. Si el almacenamiento está bloqueado, puedes seguir jugando en memoria y exportar antes de salir.

**Exportar progreso** descarga una copia JSON. Guárdala antes de cambiar de dispositivo, navegador, dirección web o ubicación del HTML sin conexión. **Importar progreso** valida el archivo y pide confirmación antes de reemplazar el historial y la partida. No se requieren cuentas ni servicios externos.

## Desarrollo

Usa Node.js 22.18 o posterior y npm. Ejecuta `npm ci` y luego `npm run dev`. Vite mostrará la dirección local.

| Comando | Función |
| --- | --- |
| `npm test` | Recorre las 29 rutas de los tres expedientes y valida sus desenlaces |
| `npm run build` | Comprueba los tipos y genera la aplicación estática en `dist/` |
| `npm run offline` | Genera `dist-offline/index.html` para abrir el simulador sin conexión |
| `npm run preview` | Sirve la compilación local para revisarla |

## Estructura

Las historias y sus transiciones están en [src/case.ts](src/case.ts), [src/email.ts](src/email.ts) y [src/control.ts](src/control.ts). Cada alternativa apunta a otra escena o a un análisis final. [src/main.tsx](src/main.tsx) coordina las vistas en React. [src/ProgressPage.tsx](src/ProgressPage.tsx) muestra el historial y [src/progress.ts](src/progress.ts) valida y recupera las partidas. [src/style.css](src/style.css) y [src/archivo](src/archivo) reúnen los estilos y los recursos editoriales.

La interfaz usa Source Serif 4 y los iconos de Lucide. Los recursos visuales proceden de los bocetos generados para UMBRAL.

## Verificación de expedientes

Al ejecutar `npm run build` o `npm run offline` se comprueban primero las rutas de todos los expedientes. Si falta un caso en la lista de resultados esperados o una decisión conduce a un resultado distinto, se detiene la compilación.

Para la revisión completa, después de `npm ci` instala Chromium con `npx playwright install chromium` una vez y ejecuta `npm run verify`. Si ya tienes un ejecutable compatible, puedes indicar su ruta en la variable de entorno `CHROMIUM_PATH`.

La revisión completa genera las versiones web y sin conexión. Playwright abre el HTML sin red y recorre cada ruta en ambos modos con anchos de 390 y 1440 píxeles. Comprueba las ayudas, la información del expediente, las decisiones, los resultados y la recuperación de la sesión. También termina varios casos seguidos para detectar si el filtro **Completados** o **Mi progreso** pierde resultados. Comprueba la reanudación en otra pestaña y la exportación, cancelación e importación de copias del historial.

GitHub Actions ejecuta la misma revisión al subir cambios o abrir y actualizar una solicitud de incorporación. La revisión editorial y visual de cada nuevo guion se detalla en [AGENTS.md](AGENTS.md).

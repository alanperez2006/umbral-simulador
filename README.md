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

La pestaña conserva una partida en curso y el último resultado de cada expediente mediante `sessionStorage`. Si el navegador bloquea ese almacenamiento, la partida continúa en memoria hasta recargar. No se requieren cuentas ni servicios externos. El filtro **Completados** cuenta cada expediente una sola vez. Desde **Mi progreso** puedes consultar cada resultado o reanudar la partida.

## Desarrollo

Usa Node.js 22.18 o posterior y npm. Ejecuta `npm ci` y luego `npm run dev`. Vite mostrará la dirección local.

| Comando | Función |
| --- | --- |
| `npm test` | Recorre las 29 rutas de los tres expedientes y valida sus desenlaces |
| `npm run build` | Comprueba los tipos y genera la aplicación estática en `dist/` |
| `npm run offline` | Genera `dist-offline/index.html` para abrir el simulador sin conexión |
| `npm run preview` | Sirve la compilación local para revisarla |

## Estructura

Las historias y sus transiciones están en [src/case.ts](src/case.ts), [src/email.ts](src/email.ts) y [src/control.ts](src/control.ts). Cada alternativa apunta a otra escena o a un análisis final. [src/main.tsx](src/main.tsx) contiene las vistas en React y la gestión de la sesión. [src/style.css](src/style.css) y [src/archivo](src/archivo) reúnen los estilos y los recursos editoriales.

La interfaz usa Source Serif 4 y los iconos de Lucide. Los recursos visuales proceden de los bocetos generados para UMBRAL.

## Verificación de expedientes

Al ejecutar `npm run build` o `npm run offline` se comprueban primero las rutas de todos los expedientes. Si falta un caso en la lista de resultados esperados o una decisión conduce a un resultado distinto, se detiene la compilación.

Para la revisión completa, después de `npm ci` instala Chromium con `npx playwright install chromium` una vez y ejecuta `npm run verify`. Si ya tienes un ejecutable compatible, puedes indicar su ruta en la variable de entorno `CHROMIUM_PATH`.

La revisión completa genera las versiones web y sin conexión. Playwright abre el HTML sin red y recorre cada ruta en ambos modos con anchos de 390 y 1440 píxeles. Comprueba las ayudas, la información del expediente, las decisiones, los resultados y la recuperación de la sesión. También termina varios casos seguidos para detectar si el filtro **Completados** o **Mi progreso** pierde resultados.

GitHub Actions ejecuta la misma revisión al subir cambios o abrir y actualizar una solicitud de incorporación. La revisión editorial y visual de cada nuevo guion se detalla en [AGENTS.md](AGENTS.md).

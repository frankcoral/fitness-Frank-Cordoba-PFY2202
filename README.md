# FITNESS — Entrenamientos y seguimiento personal

Aplicación frontend responsive para explorar rutinas de actividad física, consultar sus ejercicios y registrar el progreso de un plan personal.

## Funcionalidades

- Catálogo de **6 entrenamientos** con nombre, descripción, categoría, nivel y duración.
- Consulta REST `GET /api/entrenamientos` para obtener el catálogo.
- Consulta GraphQL `ObtenerEntrenamiento($id: ID!)` para obtener el detalle, calorías estimadas y ejercicios (series y repeticiones o tiempos).
- Navegación entre **Entrenamientos**, **Detalle** y **Mi plan**, con ruta de página no encontrada.
- Registro de rutinas en **Mi plan**, prevención de duplicados, marcado como completadas y eliminación.
- Porcentaje de avance y persistencia del plan en `localStorage` al actualizar la página.
- Estados de carga, errores con mensajes en español y botón para reintentar las consultas.
- Interfaz accesible y adaptable a escritorio y teléfonos.

## Tecnologías y arquitectura

- **React 19**, **Vite 8**, JavaScript, HTML5 y CSS3.
- **React Router** con `HashRouter` para navegación compatible con GitHub Pages.
- **MSW** para responder a servicios REST y GraphQL locales; el Service Worker se inicia antes de renderizar React.
- **Apollo Client 4**, GraphQL y RxJS para consultar detalles y gestionar errores/reintentos.
- **Context API**, hooks y `localStorage` para el estado compartido del plan.
- **Jest 30**, **React Testing Library**, **babel-jest** y **Cypress 16** para pruebas unitarias, de componentes y E2E.
- **ESLint** para análisis estático del código.

Los endpoints REST y GraphQL son servicios simulados con MSW. No requieren un backend remoto; en la interfaz se presentan como funcionalidades normales de FITNESS.

## Requisitos

- Node.js 24 y npm en Windows PowerShell.
- Chrome instalado para los recorridos Cypress.

## Instalación y ejecución local

Desde la carpeta donde se encuentra `package.json`:

```powershell
npm.cmd install
npm.cmd run dev
```

Abre la dirección mostrada por Vite, con la ruta de proyecto configurada en `vite.config.js`, y navega a `#/entrenamientos`.

En caso de no estar disponible el ejecutable local de Cypress después de instalar las dependencias:

```powershell
npx.cmd cypress install
npx.cmd cypress verify
```

## Comprobaciones

```powershell
npm.cmd run lint
npm.cmd run test
npm.cmd run test:coverage
npm.cmd run build
```

La suite de Jest/RTL comprueba el catálogo, detalle, servicios REST y GraphQL, configuración de Apollo, handlers MSW, validación de datos, reintentos, tiempos de espera, presentación de repeticiones, y persistencia y operaciones del plan.

**Objetivo de cobertura:** al menos 90 % en sentencias, funciones y líneas. El comando `test:coverage` imprime las métricas reales de la versión instalada. Los archivos de datos fijos, el arranque `main.jsx`, el Service Worker del navegador y los propios archivos de pruebas no forman parte del cálculo de cobertura de Jest.

### Recorridos E2E en Chrome

En una terminal, compila e inicia la vista previa de producción:

```powershell
npm.cmd run build
npm.cmd run preview
```

Con la vista previa activa, en otra terminal ejecuta:

```powershell
npm.cmd run test:e2e
```

La configuración de Cypress utiliza `http://localhost:4173` y valida la ruta de publicación del repositorio. Los cinco recorridos cubren catálogo REST, detalle GraphQL, prevención de duplicados, progreso persistente y eliminación del plan.

## Estructura principal

```text
src/
  components/common/        Estado reutilizable de carga y error
  components/molecules/     Tarjetas del catálogo
  context/                  Contexto y proveedor del plan
  graphql/                  Consulta parametrizada
  hooks/                    Estado y lógica de las pantallas
  mocks/data/               Catálogo y ejercicios de ejemplo
  mocks/handlers.js         Endpoints REST y GraphQL con MSW
  pages/                    Catálogo, detalle y Mi plan
  services/                 Cliente Apollo y servicio REST/GraphQL
  __tests__/                Pruebas Jest + RTL
cypress/e2e/                 Recorridos completos de Chrome
public/                     Ícono FITNESS y Service Worker
  
evidencias/                Capturas de ejecución y pruebas
```

## Evidencias conservadas

- `01-jest-cobertura.png`: resultado de cobertura en Jest. Si se agregan nuevas pruebas, actualizar esta captura para que coincida con el código final.
- `02-cypress-e2e.png`: recorridos E2E aprobados.
- `03-catalogo-entrenamientos.png`: catálogo en escritorio.
- `04-detalle-graphql.png`: detalle del entrenamiento y ejercicios.
- `04-entrenamiento-agregado.png`: entrenamiento guardado y prevención de duplicados.
- `06-responsive-catalogo.png`: catálogo en teléfono.
- `07-responsive-mi-plan.png`: progreso en teléfono.

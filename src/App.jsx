import {
  HashRouter,
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
} from "react-router";
import Entrenamientos from "./pages/Entrenamientos";
import DetalleEntrenamiento from "./pages/DetalleEntrenamiento";
import MiPlan from "./pages/MiPlan";

function PaginaNoEncontrada() {
  return (
    <main className="pagina-no-encontrada">
      <h1>Página no encontrada</h1>
      <p>La página que buscas no está disponible.</p>
      <Link to="/entrenamientos">Volver a entrenamientos</Link>
    </main>
  );
}

export default function App() {
  return (
    <HashRouter>
      <div className="aplicacion-fitness">
        <header className="cabecera-sitio">
          <div className="contenedor-cabecera">
            <Link className="marca-fitness" to="/entrenamientos">
              FITNESS
            </Link>

            <nav aria-label="Navegación principal">
              <NavLink
                to="/entrenamientos"
                className={({ isActive }) =>
                  isActive ? "enlace-navegacion activo" : "enlace-navegacion"
                }
              >
                Entrenamientos
              </NavLink>
              <NavLink
                to="/mi-plan"
                className={({ isActive }) =>
                  isActive ? "enlace-navegacion activo" : "enlace-navegacion"
                }
              >
                Mi plan
              </NavLink>
            </nav>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<Navigate to="/entrenamientos" replace />} />

          <Route path="/entrenamientos" element={<Entrenamientos />} />

          <Route
            path="/entrenamientos/:id"
            element={<DetalleEntrenamiento />}
          />

          <Route path="/mi-plan" element={<MiPlan />} />

          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>

        <footer className="pie-sitio">
          <p>FITNESS · Entrena a tu ritmo, avanza a tu manera.</p>
        </footer>
      </div>
    </HashRouter>
  );
}

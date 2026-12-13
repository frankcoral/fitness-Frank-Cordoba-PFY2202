import TarjetaEntrenamiento from "../components/molecules/TarjetaEntrenamiento";
import EstadoConsulta from "../components/common/EstadoConsulta";
import { useEntrenamientos } from "../hooks/useEntrenamientos";

export default function Entrenamientos() {
  const { entrenamientos, estado, error, reintentar } = useEntrenamientos();

  return (
    <main className="pagina-entrenamientos">
      <header className="encabezado-pagina">
        <span className="etiqueta-seccion">CATÁLOGO FITNESS</span>
        <h1>Encuentra tu próximo entrenamiento</h1>
        <p>
          Explora nuestras rutinas de cardio, fuerza, movilidad y entrenamiento
          funcional. Elige una y comienza a avanzar hacia tus objetivos.
        </p>
      </header>

      <EstadoConsulta
        estado={estado}
        error={error}
        reintentar={reintentar}
        vacio={entrenamientos.length === 0}
        mensajeVacio="Todavía no hay entrenamientos disponibles."
      />

      {estado === "exito" && entrenamientos.length > 0 && (
        <section className="seccion-catalogo" aria-labelledby="titulo-catalogo">
          <div className="encabezado-catalogo">
            <h2 id="titulo-catalogo">Entrenamientos disponibles</h2>
            <p>
              {entrenamientos.length}{" "}
              {entrenamientos.length === 1
                ? "entrenamiento disponible"
                : "entrenamientos disponibles"}
            </p>
          </div>

          <div className="cuadricula-entrenamientos">
            {entrenamientos.map((entrenamiento) => (
              <TarjetaEntrenamiento
                key={entrenamiento.id}
                entrenamiento={entrenamiento}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

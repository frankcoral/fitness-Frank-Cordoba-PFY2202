import { Link, useParams } from "react-router";
import EstadoConsulta from "../components/common/EstadoConsulta";
import { useDetalleEntrenamiento } from "../hooks/useDetalleEntrenamiento";
import { usePlanContext } from "../context/PlanEntrenamientosContext";

function formatearRepeticiones(repeticiones) {
  if (/^\d+$/.test(repeticiones)) {
    return `${repeticiones} repeticiones`;
  }

  if (/^\d+ por pierna$/.test(repeticiones)) {
    return repeticiones.replace(" por pierna", " repeticiones por pierna");
  }

  return repeticiones;
}

export default function DetalleEntrenamiento() {
  const { id } = useParams();

  const { entrenamiento, estado, error, reintentar } =
    useDetalleEntrenamiento(id);

  const { plan, agregarEntrenamiento } = usePlanContext();

  const estaEnPlan = plan.some((item) => item.id === entrenamiento?.id);
  return (
    <main className="pagina-detalle">
      <nav className="navegacion-regreso" aria-label="Navegación de regreso">
        <Link to="/entrenamientos">← Volver a entrenamientos</Link>
      </nav>

      <EstadoConsulta estado={estado} error={error} reintentar={reintentar} />

      {estado === "exito" && entrenamiento && (
        <>
          <header className="encabezado-detalle">
            <span className="etiqueta-seccion">PLAN DE ENTRENAMIENTO</span>

            <h1>{entrenamiento.titulo}</h1>

            <p>{entrenamiento.descripcion}</p>

            <div className="resumen-entrenamiento">
              <div>
                <span>Categoría</span>
                <strong>{entrenamiento.categoria}</strong>
              </div>

              <div>
                <span>Nivel</span>
                <strong>{entrenamiento.nivel}</strong>
              </div>

              <div>
                <span>Duración</span>
                <strong>{entrenamiento.duracionMinutos} min</strong>
              </div>

              <div>
                <span>Calorías estimadas</span>
                <strong>{entrenamiento.caloriasEstimadas} kcal</strong>
              </div>
            </div>

            <button
              className="boton-agregar-plan"
              type="button"
              disabled={estaEnPlan}
              onClick={() => agregarEntrenamiento(entrenamiento)}
            >
              {estaEnPlan ? "Ya está en mi plan" : "Agregar a mi plan"}
            </button>
          </header>

          <section
            className="seccion-ejercicios"
            aria-labelledby="titulo-ejercicios"
          >
            <div className="encabezado-ejercicios">
              <h2 id="titulo-ejercicios">Ejercicios de la rutina</h2>
              <p>{entrenamiento.ejercicios.length} ejercicios incluidos</p>
            </div>

            {entrenamiento.ejercicios.length === 0 ? (
              <p>No hay ejercicios disponibles para esta rutina.</p>
            ) : (
              <ol className="lista-ejercicios">
                {entrenamiento.ejercicios.map((ejercicio) => (
                  <li key={ejercicio.id} className="tarjeta-ejercicio">
                    <div className="ejercicio-informacion">
                      <h3>{ejercicio.nombre}</h3>
                      <p>
                        {ejercicio.series} series ·{" "}
                        {formatearRepeticiones(ejercicio.repeticiones)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </>
      )}
    </main>
  );
}

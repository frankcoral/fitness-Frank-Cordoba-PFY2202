import { Link } from "react-router";
import { usePlanContext } from "../context/PlanEntrenamientosContext";

export default function MiPlan() {
  const { plan, completados, cambiarCompletado, quitarEntrenamiento } =
    usePlanContext();

  const porcentaje = plan.length
    ? Math.round((completados / plan.length) * 100)
    : 0;

  return (
    <main className="pagina-plan">
      <header className="encabezado-pagina">
        <span className="etiqueta-seccion">MI PROGRESO</span>
        <h1>Mi plan de entrenamientos</h1>
        <p>Organiza tus rutinas y registra tus avances.</p>
      </header>

      <section className="resumen-plan" aria-label="Resumen del progreso">
        <p>
          {plan.length}{" "}
          {plan.length === 1
            ? "entrenamiento guardado"
            : "entrenamientos guardados"}
        </p>
        <p>
          {completados} {completados === 1 ? "completado" : "completados"}
        </p>
        <p>{porcentaje}% de progreso</p>
        <progress
          value={completados}
          max={plan.length || 1}
          aria-label="Progreso de entrenamientos"
        />
      </section>

      {plan.length === 0 ? (
        <section className="estado-consulta">
          <h2>Tu plan está vacío</h2>
          <p>Explora el catálogo y agrega tu primer entrenamiento.</p>
          <Link to="/entrenamientos">Explorar entrenamientos</Link>
        </section>
      ) : (
        <section aria-labelledby="titulo-plan">
          <h2 id="titulo-plan">Rutinas de mi plan</h2>

          <div className="lista-plan">
            {plan.map((entrenamiento) => (
              <article className="tarjeta-plan" key={entrenamiento.id}>
                <div>
                  <h3>{entrenamiento.titulo}</h3>
                  <p>{entrenamiento.duracionMinutos} minutos</p>
                  <p>{entrenamiento.completado ? "Completado" : "Pendiente"}</p>
                </div>

                <label>
                  <input
                    type="checkbox"
                    checked={entrenamiento.completado}
                    onChange={() => cambiarCompletado(entrenamiento.id)}
                  />
                  Marcar como completado
                </label>

                <div className="acciones-plan">
                  <Link to={`/entrenamientos/${entrenamiento.id}`}>
                    Ver detalles
                  </Link>

                  <button
                    type="button"
                    onClick={() => quitarEntrenamiento(entrenamiento.id)}
                    aria-label={`Eliminar ${entrenamiento.titulo} del plan`}
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function EstadoConsulta({
  estado,
  error = "",
  reintentar,
  vacio = false,
  mensajeVacio = "No hay resultados disponibles.",
}) {
  if (estado === "cargando") {
    return (
      <section className="estado-consulta" role="status" aria-live="polite">
        <span className="indicador-carga" aria-hidden="true" />
        <p>Cargando información...</p>
      </section>
    );
  }

  if (estado === "error") {
    return (
      <section className="estado-consulta" role="alert">
        <h2>No pudimos cargar la información</h2>
        <p>{error || "Ocurrió un error inesperado."}</p>
        <button type="button" onClick={reintentar}>
          Reintentar consulta
        </button>
      </section>
    );
  }

  if (estado === "exito" && vacio) {
    return (
      <section className="estado-consulta" role="status">
        <h2>Sin resultados</h2>
        <p>{mensajeVacio}</p>
      </section>
    );
  }

  return null;
}

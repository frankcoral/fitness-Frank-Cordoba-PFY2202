import { Link } from "react-router";

export default function TarjetaEntrenamiento({ entrenamiento }) {
  const { id, titulo, duracionMinutos, categoria, nivel, descripcion } =
    entrenamiento;

  return (
    <article className="tarjeta-entrenamiento">
      <div className="tarjeta-etiquetas">
        <span className="etiqueta-categoria">{categoria}</span>
        <span className="etiqueta-nivel">{nivel}</span>
      </div>

      <div className="tarjeta-contenido">
        <h3>{titulo}</h3>
        <p>{descripcion}</p>

        <div className="tarjeta-duracion">
          <span aria-label={`Duración: ${duracionMinutos} minutos`}>
            {duracionMinutos} min
          </span>
        </div>
      </div>

      <Link
        className="boton-detalle"
        to={`/entrenamientos/${encodeURIComponent(id)}`}
        aria-label={`Ver detalles de ${titulo}`}
      >
        Ver entrenamiento
      </Link>
    </article>
  );
}

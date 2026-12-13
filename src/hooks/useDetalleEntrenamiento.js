import { useCallback, useEffect, useState } from "react";
import { obtenerDetalleEntrenamiento } from "../services/detallesEntrenamientosService";

export function useDetalleEntrenamiento(id) {
  const [version, setVersion] = useState(0);
  const [resultado, setResultado] = useState({
    id: null,
    version: -1,
    entrenamiento: null,
    estado: "cargando",
    error: "",
  });

  const reintentar = useCallback(() => {
    setVersion((actual) => actual + 1);
  }, []);

  useEffect(() => {
    let activo = true;

    obtenerDetalleEntrenamiento(id)
      .then((datos) => {
        if (!activo) return;

        setResultado({
          id,
          version,
          entrenamiento: datos,
          estado: "exito",
          error: "",
        });
      })
      .catch((fallo) => {
        if (!activo) return;

        setResultado({
          id,
          version,
          entrenamiento: null,
          estado: "error",
          error:
            fallo.message ||
            "No se pudieron cargar los detalles del entrenamiento.",
        });
      });

    return () => {
      activo = false;
    };
  }, [id, version]);

  const resultadoVigente = resultado.id === id && resultado.version === version;

  return {
    entrenamiento: resultadoVigente ? resultado.entrenamiento : null,
    estado: resultadoVigente ? resultado.estado : "cargando",
    error: resultadoVigente ? resultado.error : "",
    reintentar,
  };
}

import { useCallback, useEffect, useState } from "react";
import { obtenerEntrenamientos } from "../services/entrenamientosService";

export function useEntrenamientos() {
  const [entrenamientos, setEntrenamientos] = useState([]);
  const [estado, setEstado] = useState("cargando");
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  const reintentar = useCallback(() => {
    setEstado("cargando");
    setError("");
    setVersion((actual) => actual + 1);
  }, []);

  useEffect(() => {
    let activo = true;

    obtenerEntrenamientos()
      .then((datos) => {
        if (!activo) return;

        setEntrenamientos(datos);
        setError("");
        setEstado("exito");
      })
      .catch((fallo) => {
        if (!activo) return;

        setEntrenamientos([]);
        setError(fallo.message || "No se pudieron cargar los entrenamientos.");
        setEstado("error");
      });

    return () => {
      activo = false;
    };
  }, [version]);

  return {
    entrenamientos,
    estado,
    error,
    reintentar,
  };
}

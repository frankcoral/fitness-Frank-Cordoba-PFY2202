import {
  CombinedGraphQLErrors,
  ServerError,
  ServerParseError,
} from "@apollo/client/errors";
import { OBTENER_ENTRENAMIENTO } from "../graphql/consultas";
import { apolloClient } from "./apolloClient";

function validarDetalle(entrenamiento) {
  return (
    entrenamiento !== null &&
    typeof entrenamiento === "object" &&
    typeof entrenamiento.id === "string" &&
    typeof entrenamiento.titulo === "string" &&
    entrenamiento.titulo.trim().length > 0 &&
    Number.isFinite(entrenamiento.duracionMinutos) &&
    entrenamiento.duracionMinutos > 0 &&
    typeof entrenamiento.categoria === "string" &&
    Number.isFinite(entrenamiento.caloriasEstimadas) &&
    entrenamiento.caloriasEstimadas >= 0 &&
    Array.isArray(entrenamiento.ejercicios) &&
    entrenamiento.ejercicios.every(
      (ejercicio) =>
        typeof ejercicio.id === "string" &&
        typeof ejercicio.nombre === "string" &&
        ejercicio.nombre.trim().length > 0 &&
        Number.isInteger(ejercicio.series) &&
        ejercicio.series > 0 &&
        typeof ejercicio.repeticiones === "string" &&
        ejercicio.repeticiones.trim().length > 0,
    )
  );
}

export async function obtenerDetalleEntrenamiento(id) {
  if (typeof id !== "string" || !id.trim()) {
    throw new Error("El identificador del entrenamiento no es válido.");
  }

  try {
    const resultado = await apolloClient.query({
      query: OBTENER_ENTRENAMIENTO,
      variables: { id },
      fetchPolicy: "network-only",
      errorPolicy: "none",
    });

    const entrenamiento = resultado.data?.entrenamiento;

    if (!validarDetalle(entrenamiento)) {
      throw new Error(
        "El servicio devolvió detalles de entrenamiento no válidos.",
      );
    }

    return entrenamiento;
  } catch (error) {
    if (CombinedGraphQLErrors.is(error)) {
      throw new Error(
        error.errors[0]?.message ||
          "No se pudieron consultar los detalles del entrenamiento.",
        { cause: error },
      );
    }

    if (ServerError.is(error)) {
      throw new Error(
        "El servicio de detalles no está disponible temporalmente.",
        { cause: error },
      );
    }

    if (ServerParseError.is(error)) {
      throw new Error("El servicio GraphQL devolvió una respuesta no válida.", {
        cause: error,
      });
    }

    if (error.name === "AbortError") {
      throw new Error("La consulta de detalles tardó demasiado.", {
        cause: error,
      });
    }

    if (error instanceof TypeError) {
      throw new Error("No se pudo conectar con el servicio de detalles.", {
        cause: error,
      });
    }

    throw error;
  }
}

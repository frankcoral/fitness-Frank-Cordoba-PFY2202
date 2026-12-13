const URL_ENTRENAMIENTOS = `${import.meta.env.BASE_URL}api/entrenamientos`;
const TIEMPO_LIMITE_MS = 8000;

function validarEntrenamientos(datos) {
  return (
    Array.isArray(datos) &&
    datos.every(
      (entrenamiento) =>
        typeof entrenamiento.id === "string" &&
        typeof entrenamiento.titulo === "string" &&
        entrenamiento.titulo.trim().length > 0 &&
        Number.isFinite(entrenamiento.duracionMinutos) &&
        entrenamiento.duracionMinutos > 0 &&
        typeof entrenamiento.categoria === "string" &&
        entrenamiento.categoria.trim().length > 0,
    )
  );
}

export async function obtenerEntrenamientos() {
  const controller = new AbortController();
  const temporizador = setTimeout(() => controller.abort(), TIEMPO_LIMITE_MS);

  try {
    const respuesta = await fetch(URL_ENTRENAMIENTOS, {
      signal: controller.signal,
    });

    if (respuesta.status === 404) {
      throw new Error("No se encontró el catálogo de entrenamientos.");
    }

    if (respuesta.status >= 500) {
      throw new Error(
        "El servicio de entrenamientos no está disponible temporalmente.",
      );
    }

    if (!respuesta.ok) {
      throw new Error("No se pudieron obtener los entrenamientos.");
    }

    let datos;

    try {
      datos = await respuesta.json();
    } catch {
      throw new Error("El servicio devolvió una respuesta JSON no válida.");
    }

    if (!validarEntrenamientos(datos)) {
      throw new Error(
        "El catálogo de entrenamientos contiene datos no válidos.",
      );
    }

    return datos;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("La consulta de entrenamientos tardó demasiado.", {
        cause: error,
      });
    }

    if (error instanceof TypeError) {
      throw new Error(
        "No se pudo conectar con el servicio de entrenamientos.",
        { cause: error },
      );
    }

    throw error;
  } finally {
    clearTimeout(temporizador);
  }
}

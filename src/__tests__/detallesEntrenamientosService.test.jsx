import { obtenerDetalleEntrenamiento } from "../services/detallesEntrenamientosService";
import { apolloClient } from "../services/apolloClient";
import { OBTENER_ENTRENAMIENTO } from "../graphql/consultas";

jest.mock("@apollo/client/errors", () => ({
  CombinedGraphQLErrors: {
    is: (error) => error?.tipo === "graphql",
  },
  ServerError: {
    is: (error) => error?.tipo === "servidor",
  },
  ServerParseError: {
    is: (error) => error?.tipo === "json",
  },
}));

jest.mock("../graphql/consultas", () => ({
  OBTENER_ENTRENAMIENTO: "consulta-de-prueba",
}));

jest.mock("../services/apolloClient", () => ({
  apolloClient: {
    query: jest.fn(),
  },
}));

const ejercicio = {
  id: "ej-001",
  nombre: "Sentadillas",
  series: 3,
  repeticiones: "15",
};

const rutina = {
  id: "ent-001",
  titulo: "Cardio de resistencia",
  duracionMinutos: 30,
  categoria: "Cardio",
  nivel: "Intermedio",
  descripcion: "Rutina cardiovascular",
  caloriasEstimadas: 280,
  ejercicios: [ejercicio],
};

function responder(entrenamiento = rutina) {
  apolloClient.query.mockResolvedValue({
    data: { entrenamiento },
  });
}

beforeEach(() => {
  jest.resetAllMocks();
});

describe("Servicio GraphQL de entrenamientos", () => {
  test("consulta correctamente por identificador", async () => {
    responder();

    await expect(
      obtenerDetalleEntrenamiento("ent-001")
    ).resolves.toEqual(rutina);

    expect(apolloClient.query).toHaveBeenCalledWith({
      query: OBTENER_ENTRENAMIENTO,
      variables: { id: "ent-001" },
      fetchPolicy: "network-only",
      errorPolicy: "none",
    });
  });

  test("acepta un entrenamiento sin ejercicios", async () => {
    responder({ ...rutina, ejercicios: [] });

    const resultado = await obtenerDetalleEntrenamiento("ent-001");

    expect(resultado.ejercicios).toEqual([]);
  });

  test.each([
    null,
    undefined,
    123,
    "",
    "   ",
  ])("rechaza el identificador inválido %s", async (id) => {
    await expect(
      obtenerDetalleEntrenamiento(id)
    ).rejects.toThrow(
      "El identificador del entrenamiento no es válido."
    );

    expect(apolloClient.query).not.toHaveBeenCalled();
  });

  test("rechaza una respuesta sin datos", async () => {
    apolloClient.query.mockResolvedValue({});

    await expect(
      obtenerDetalleEntrenamiento("ent-001")
    ).rejects.toThrow(
      "El servicio devolvió detalles de entrenamiento no válidos."
    );
  });

  test.each([
    ["entrenamiento nulo", null],
    ["entrenamiento numérico", 123],
    ["ID incorrecto", { ...rutina, id: 123 }],
    ["título ausente", { ...rutina, titulo: undefined }],
    ["título vacío", { ...rutina, titulo: " " }],
    ["duración textual", { ...rutina, duracionMinutos: "30" }],
    ["duración cero", { ...rutina, duracionMinutos: 0 }],
    ["categoría ausente", { ...rutina, categoria: undefined }],
    ["calorías ausentes", { ...rutina, caloriasEstimadas: undefined }],
    ["calorías negativas", { ...rutina, caloriasEstimadas: -10 }],
    ["ejercicios nulos", { ...rutina, ejercicios: null }],
    ["ejercicios incorrectos", { ...rutina, ejercicios: {} }],
    ["ID de ejercicio inválido", {
      ...rutina,
      ejercicios: [{ ...ejercicio, id: 123 }],
    }],
    ["nombre de ejercicio ausente", {
      ...rutina,
      ejercicios: [{ ...ejercicio, nombre: undefined }],
    }],
    ["nombre de ejercicio vacío", {
      ...rutina,
      ejercicios: [{ ...ejercicio, nombre: " " }],
    }],
    ["series decimales", {
      ...rutina,
      ejercicios: [{ ...ejercicio, series: 1.5 }],
    }],
    ["series cero", {
      ...rutina,
      ejercicios: [{ ...ejercicio, series: 0 }],
    }],
    ["repeticiones numéricas", {
      ...rutina,
      ejercicios: [{ ...ejercicio, repeticiones: 15 }],
    }],
    ["repeticiones vacías", {
      ...rutina,
      ejercicios: [{ ...ejercicio, repeticiones: " " }],
    }],
  ])("rechaza %s", async (_, datos) => {
    responder(datos);

    await expect(
      obtenerDetalleEntrenamiento("ent-001")
    ).rejects.toThrow(
      "El servicio devolvió detalles de entrenamiento no válidos."
    );
  });

  test("muestra el mensaje de error GraphQL", async () => {
    apolloClient.query.mockRejectedValue(
      Object.assign(new Error("GraphQL"), {
        tipo: "graphql",
        errors: [{ message: "Entrenamiento no encontrado" }],
      })
    );

    await expect(
      obtenerDetalleEntrenamiento("ent-999")
    ).rejects.toThrow("Entrenamiento no encontrado");
  });

  test("utiliza un mensaje alternativo si GraphQL no informa el error", async () => {
    apolloClient.query.mockRejectedValue(
      Object.assign(new Error("GraphQL"), {
        tipo: "graphql",
        errors: [],
      })
    );

    await expect(
      obtenerDetalleEntrenamiento("ent-001")
    ).rejects.toThrow(
      "No se pudieron consultar los detalles del entrenamiento."
    );
  });

  test("identifica un error del servidor", async () => {
    apolloClient.query.mockRejectedValue(
      Object.assign(new Error("HTTP 503"), {
        tipo: "servidor",
      })
    );

    await expect(
      obtenerDetalleEntrenamiento("ent-001")
    ).rejects.toThrow(
      "El servicio de detalles no está disponible temporalmente."
    );
  });

  test("identifica respuestas GraphQL con JSON inválido", async () => {
    apolloClient.query.mockRejectedValue(
      Object.assign(new Error("JSON inválido"), {
        tipo: "json",
      })
    );

    await expect(
      obtenerDetalleEntrenamiento("ent-001")
    ).rejects.toThrow(
      "El servicio GraphQL devolvió una respuesta no válida."
    );
  });

  test("reconoce consultas canceladas por tiempo de espera", async () => {
    const error = new Error("Cancelada");
    error.name = "AbortError";

    apolloClient.query.mockRejectedValue(error);

    await expect(
      obtenerDetalleEntrenamiento("ent-001")
    ).rejects.toThrow(
      "La consulta de detalles tardó demasiado."
    );
  });

  test("identifica errores de conexión", async () => {
    apolloClient.query.mockRejectedValue(
      new TypeError("Failed to fetch")
    );

    await expect(
      obtenerDetalleEntrenamiento("ent-001")
    ).rejects.toThrow(
      "No se pudo conectar con el servicio de detalles."
    );
  });

  test("conserva errores inesperados", async () => {
    apolloClient.query.mockRejectedValue(
      new Error("Error inesperado")
    );

    await expect(
      obtenerDetalleEntrenamiento("ent-001")
    ).rejects.toThrow("Error inesperado");
  });
});

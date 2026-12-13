import { obtenerEntrenamientos } from "../services/entrenamientosService";

const rutina = {
  id: "ent-001",
  titulo: "Cardio de resistencia",
  duracionMinutos: 30,
  categoria: "Cardio",
};

const fetchOriginal = global.fetch;

function responder(estado = 200, datos = [rutina]) {
  global.fetch.mockResolvedValue({
    status: estado,
    ok: estado >= 200 && estado < 300,
    json: jest.fn().mockResolvedValue(datos),
  });
}

beforeEach(() => {
  global.fetch = jest.fn();
});

afterEach(() => {
  global.fetch = fetchOriginal;
  jest.useRealTimers();
});

describe("Servicio REST de entrenamientos", () => {
  test("obtiene entrenamientos válidos", async () => {
    responder();

    await expect(obtenerEntrenamientos())
      .resolves.toEqual([rutina]);

    expect(global.fetch).toHaveBeenCalledWith(
      "/api/entrenamientos",
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      }),
    );
  });

  test("acepta un catálogo vacío", async () => {
    responder(200, []);

    await expect(obtenerEntrenamientos())
      .resolves.toEqual([]);
  });

  test("informa cuando el catálogo no existe", async () => {
    responder(404);

    await expect(obtenerEntrenamientos()).rejects.toThrow(
      "No se encontró el catálogo de entrenamientos.",
    );
  });

  test("distingue los errores del servidor", async () => {
    responder(503);

    await expect(obtenerEntrenamientos()).rejects.toThrow(
      "El servicio de entrenamientos no está disponible temporalmente.",
    );
  });

  test("maneja otros errores HTTP", async () => {
    responder(403);

    await expect(obtenerEntrenamientos()).rejects.toThrow(
      "No se pudieron obtener los entrenamientos.",
    );
  });

  test("detecta una respuesta JSON incorrecta", async () => {
    global.fetch.mockResolvedValue({
      status: 200,
      ok: true,
      json: jest.fn().mockRejectedValue(new SyntaxError("JSON inválido")),
    });

    await expect(obtenerEntrenamientos()).rejects.toThrow(
      "El servicio devolvió una respuesta JSON no válida.",
    );
  });

  test.each([
    ["respuesta nula", null],
    ["respuesta que no es una lista", {}],
    ["identificador numérico", [{ ...rutina, id: 1 }]],
    ["título ausente", [{ ...rutina, titulo: undefined }]],
    ["título vacío", [{ ...rutina, titulo: " " }]],
    ["duración no numérica", [{ ...rutina, duracionMinutos: "30" }]],
    ["duración cero", [{ ...rutina, duracionMinutos: 0 }]],
    ["categoría ausente", [{ ...rutina, categoria: undefined }]],
    ["categoría vacía", [{ ...rutina, categoria: " " }]],
  ])("rechaza %s", async (_, datos) => {
    responder(200, datos);

    await expect(obtenerEntrenamientos()).rejects.toThrow(
      "El catálogo de entrenamientos contiene datos no válidos.",
    );
  });

  test("informa errores de conexión", async () => {
    global.fetch.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(obtenerEntrenamientos()).rejects.toThrow(
      "No se pudo conectar con el servicio de entrenamientos.",
    );
  });

  test("reconoce una solicitud cancelada", async () => {
    const error = new Error("Solicitud cancelada");
    error.name = "AbortError";

    global.fetch.mockRejectedValue(error);

    await expect(obtenerEntrenamientos()).rejects.toThrow(
      "La consulta de entrenamientos tardó demasiado.",
    );
  });

  test("conserva otros errores inesperados", async () => {
    global.fetch.mockRejectedValue(
      new Error("Error desconocido"),
    );

    await expect(obtenerEntrenamientos()).rejects.toThrow(
      "Error desconocido",
    );
  });

  test("cancela automáticamente una consulta demasiado lenta", async () => {
    jest.useFakeTimers();

    global.fetch.mockImplementation(
      (_, { signal }) =>
        new Promise((resolve, reject) => {
          signal.addEventListener("abort", () => {
            const error = new Error("Cancelada");
            error.name = "AbortError";
            reject(error);
          });
        }),
    );

    const consulta = obtenerEntrenamientos();

    jest.advanceTimersByTime(8000);

    await expect(consulta).rejects.toThrow(
      "La consulta de entrenamientos tardó demasiado.",
    );
  });
});

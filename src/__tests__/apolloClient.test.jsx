import { ApolloClient, ApolloLink, HttpLink } from "@apollo/client";
import { RetryLink } from "@apollo/client/link/retry";
import { apolloClient } from "../services/apolloClient";
import { OBTENER_ENTRENAMIENTO } from "../graphql/consultas";

jest.mock("@apollo/client", () => ({
  ApolloClient: jest.fn().mockImplementation(function (opciones) {
    this.opciones = opciones;
  }),
  ApolloLink: {
    from: jest.fn((enlaces) => enlaces),
  },
  HttpLink: jest.fn().mockImplementation(function (opciones) {
    this.opciones = opciones;
  }),
  InMemoryCache: jest.fn().mockImplementation(function () {}),
  gql: jest.fn((partes) => partes.join("")),
}));

jest.mock("@apollo/client/link/retry", () => ({
  RetryLink: jest.fn().mockImplementation(function (opciones) {
    this.opciones = opciones;
  }),
}));

const fetchOriginal = global.fetch;

function consultar(opciones) {
  const fetchApollo = HttpLink.mock.instances[0].opciones.fetch;
  return fetchApollo("/graphql", opciones);
}

beforeEach(() => {
  global.fetch = jest.fn();
});

afterEach(() => {
  global.fetch = fetchOriginal;
  jest.useRealTimers();
});

describe("Configuracion de Apollo Client", () => {
  test("configura Apollo con enlaces y cache", () => {
    expect(ApolloClient).toHaveBeenCalledTimes(1);
    expect(ApolloLink.from).toHaveBeenCalledTimes(1);
    expect(apolloClient.opciones.link).toHaveLength(2);
    expect(apolloClient.opciones.defaultOptions.query.fetchPolicy)
      .toBe("network-only");
  });

  test("configura un reintento adicional", () => {
    expect(RetryLink).toHaveBeenCalledWith(
      expect.objectContaining({
        attempts: { max: 2 },
      }),
    );
  });

  test("configura la URL GraphQL", () => {
    expect(HttpLink).toHaveBeenCalledWith(
      expect.objectContaining({
        uri: "/graphql",
        fetch: expect.any(Function),
      }),
    );
  });

  test("define una consulta GraphQL parametrizada", () => {
    expect(OBTENER_ENTRENAMIENTO).toContain(
      "query ObtenerEntrenamiento($id: ID!)",
    );
  });
});

describe("Fetch de Apollo con timeout", () => {
  test("completa una consulta correctamente", async () => {
    const respuesta = { ok: true };
    global.fetch.mockResolvedValue(respuesta);

    await expect(consultar()).resolves.toBe(respuesta);

    expect(global.fetch).toHaveBeenCalledWith(
      "/graphql",
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      }),
    );
  });

  test("conserva las opciones de la solicitud", async () => {
    global.fetch.mockResolvedValue({ ok: true });

    await consultar({
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });

    expect(global.fetch).toHaveBeenCalledWith(
      "/graphql",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
      }),
    );
  });

  test("respeta una señal cancelada previamente", async () => {
    const controlador = new AbortController();
    controlador.abort();

    global.fetch.mockResolvedValue({ ok: true });

    await consultar({ signal: controlador.signal });

    const opciones = global.fetch.mock.calls[0][1];
    expect(opciones.signal.aborted).toBe(true);
  });

  test("propaga una cancelacion externa", async () => {
    const controlador = new AbortController();

    global.fetch.mockImplementation(
      (_, { signal }) =>
        new Promise((resolve, reject) => {
          signal.addEventListener("abort", () => {
            reject(new Error("Solicitud cancelada"));
          });
        }),
    );

    const solicitud = consultar({
      signal: controlador.signal,
    });

    const resultado = expect(solicitud).rejects.toThrow(
      "Solicitud cancelada",
    );

    controlador.abort();
    await resultado;
  });

  test("cancela consultas superiores a ocho segundos", async () => {
    jest.useFakeTimers();

    global.fetch.mockImplementation(
      (_, { signal }) =>
        new Promise((resolve, reject) => {
          signal.addEventListener("abort", () => {
            const error = new Error("Tiempo agotado");
            error.name = "AbortError";
            reject(error);
          });
        }),
    );

    const solicitud = consultar();
    const resultado = expect(solicitud).rejects.toMatchObject({
      name: "AbortError",
    });

    jest.advanceTimersByTime(8000);

    await resultado;
  });

  test("propaga errores de red", async () => {
    global.fetch.mockRejectedValue(
      new TypeError("Error de conexion"),
    );

    await expect(consultar()).rejects.toThrow(
      "Error de conexion",
    );
  });
});

import { http, HttpResponse } from "msw/http";
import { graphql } from "msw/graphql";
import {
  handlers,
  restHandlers,
  graphqlHandlers,
} from "../mocks/handlers";
import { entrenamientos } from "../mocks/data/entrenamientos";
import { detallesEntrenamientos } from "../mocks/data/detallesEntrenamientos";

jest.mock("msw/http", () => ({
  http: {
    get: jest.fn((ruta, resolver) => ({ ruta, resolver })),
  },
  HttpResponse: {
    json: jest.fn((datos) => ({ datos })),
  },
}));

jest.mock("msw/graphql", () => ({
  graphql: {
    link: jest.fn((ruta) => ({
      query: jest.fn((nombre, resolver) => ({
        ruta,
        nombre,
        resolver,
      })),
    })),
  },
}));

describe("Handlers MSW", () => {
  test("registra los endpoints REST y GraphQL", () => {
    expect(http.get).toHaveBeenCalledWith(
      "*/api/entrenamientos",
      expect.any(Function),
    );
    expect(graphql.link).toHaveBeenCalledWith("*/graphql");
    expect(handlers).toHaveLength(2);
  });

  test("REST devuelve el catalogo", () => {
    const respuesta = restHandlers[0].resolver();

    expect(respuesta.datos).toEqual(entrenamientos);
    expect(HttpResponse.json).toHaveBeenCalled();
  });

  test("GraphQL devuelve ejercicios y calorias", () => {
    const respuesta = graphqlHandlers[0].resolver({
      variables: { id: "ent-001" },
    });

    expect(respuesta.datos.data.entrenamiento).toEqual({
      ...entrenamientos.find((item) => item.id === "ent-001"),
      ...detallesEntrenamientos["ent-001"],
    });
  });

  test("GraphQL informa entrenamientos inexistentes", () => {
    const respuesta = graphqlHandlers[0].resolver({
      variables: { id: "ent-999" },
    });

    expect(respuesta.datos.errors[0].message).toBe(
      "No se encontró el entrenamiento solicitado.",
    );
  });
});

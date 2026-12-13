import { http, HttpResponse } from "msw/http";
import { graphql } from "msw/graphql";
import { entrenamientos } from "./data/entrenamientos";
import { detallesEntrenamientos } from "./data/detallesEntrenamientos";

const apiGraphQL = graphql.link("*/graphql");

export const restHandlers = [
  http.get("*/api/entrenamientos", () => {
    return HttpResponse.json(entrenamientos);
  }),
];

export const graphqlHandlers = [
  apiGraphQL.query("ObtenerEntrenamiento", ({ variables }) => {
    const entrenamiento = entrenamientos.find(
      (item) => item.id === variables.id,
    );

    const detalle = detallesEntrenamientos[variables.id];

    if (!entrenamiento || !detalle) {
      return HttpResponse.json({
        errors: [{ message: "No se encontró el entrenamiento solicitado." }],
      });
    }

    return HttpResponse.json({
      data: {
        entrenamiento: {
          ...entrenamiento,
          ...detalle,
        },
      },
    });
  }),
];

export const handlers = [...restHandlers, ...graphqlHandlers];

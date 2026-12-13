import { gql } from "@apollo/client";

export const OBTENER_ENTRENAMIENTO = gql`
  query ObtenerEntrenamiento($id: ID!) {
    entrenamiento(id: $id) {
      id
      titulo
      duracionMinutos
      categoria
      nivel
      descripcion
      caloriasEstimadas
      ejercicios {
        id
        nombre
        series
        repeticiones
      }
    }
  }
`;

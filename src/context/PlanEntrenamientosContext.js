import { createContext, useContext } from "react";

export const PlanEntrenamientosContext = createContext(null);

export function usePlanContext() {
  const contexto = useContext(PlanEntrenamientosContext);

  if (!contexto) {
    throw new Error(
      "El plan de entrenamientos debe utilizarse dentro de su proveedor.",
    );
  }

  return contexto;
}

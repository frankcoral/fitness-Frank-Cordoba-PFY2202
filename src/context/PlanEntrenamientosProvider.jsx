import { PlanEntrenamientosContext } from "./PlanEntrenamientosContext";
import { usePlanEntrenamientos } from "../hooks/usePlanEntrenamientos";

export default function PlanEntrenamientosProvider({ children }) {
  const planEntrenamientos = usePlanEntrenamientos();

  return (
    <PlanEntrenamientosContext.Provider value={planEntrenamientos}>
      {children}
    </PlanEntrenamientosContext.Provider>
  );
}

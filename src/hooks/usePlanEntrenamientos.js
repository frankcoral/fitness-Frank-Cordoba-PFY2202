import { useCallback, useEffect, useState } from "react";

const CLAVE_PLAN = "fitness-plan-entrenamientos";

function cargarPlan() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_PLAN) ?? "[]");

    if (!Array.isArray(datos)) return [];

    return datos.filter(
      (item) =>
        item !== null &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.titulo === "string" &&
        typeof item.completado === "boolean",
    );
  } catch {
    return [];
  }
}

export function usePlanEntrenamientos() {
  const [plan, setPlan] = useState(cargarPlan);

  useEffect(() => {
    localStorage.setItem(CLAVE_PLAN, JSON.stringify(plan));
  }, [plan]);

  const agregarEntrenamiento = useCallback((entrenamiento) => {
    setPlan((actual) => {
      if (actual.some((item) => item.id === entrenamiento.id)) {
        return actual;
      }

      return [
        ...actual,
        {
          id: entrenamiento.id,
          titulo: entrenamiento.titulo,
          duracionMinutos: entrenamiento.duracionMinutos,
          completado: false,
        },
      ];
    });
  }, []);

  const cambiarCompletado = useCallback((id) => {
    setPlan((actual) =>
      actual.map((item) =>
        item.id === id ? { ...item, completado: !item.completado } : item,
      ),
    );
  }, []);

  const quitarEntrenamiento = useCallback((id) => {
    setPlan((actual) => actual.filter((item) => item.id !== id));
  }, []);

  const completados = plan.filter((item) => item.completado).length;

  return {
    plan,
    completados,
    agregarEntrenamiento,
    cambiarCompletado,
    quitarEntrenamiento,
  };
}

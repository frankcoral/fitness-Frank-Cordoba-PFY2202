import { act, renderHook } from "@testing-library/react";
import PlanEntrenamientosProvider from "../context/PlanEntrenamientosProvider";
import { usePlanContext } from "../context/PlanEntrenamientosContext";

const entrenamiento = {
  id: "ent-003",
  titulo: "Movilidad y flexibilidad",
  duracionMinutos: 20,
};

beforeEach(() => {
  localStorage.clear();
});

describe("PlanEntrenamientosProvider", () => {
  test("comparte el plan, registra avances y los guarda", () => {
    const { result } = renderHook(() => usePlanContext(), {
      wrapper: PlanEntrenamientosProvider,
    });

    expect(result.current.plan).toEqual([]);

    act(() => result.current.agregarEntrenamiento(entrenamiento));
    expect(result.current.plan).toHaveLength(1);
    expect(result.current.completados).toBe(0);

    act(() => result.current.cambiarCompletado(entrenamiento.id));
    expect(result.current.completados).toBe(1);
    expect(JSON.parse(localStorage.getItem("fitness-plan-entrenamientos")))
      .toEqual([{ ...entrenamiento, completado: true }]);

    act(() => result.current.quitarEntrenamiento(entrenamiento.id));
    expect(result.current.plan).toEqual([]);
  });

  test("informa cuando se intenta leer el plan sin proveedor", () => {
    const aviso = jest.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(() => renderHook(() => usePlanContext())).toThrow(
        "El plan de entrenamientos debe utilizarse dentro de su proveedor.",
      );
    } finally {
      aviso.mockRestore();
    }
  });
});

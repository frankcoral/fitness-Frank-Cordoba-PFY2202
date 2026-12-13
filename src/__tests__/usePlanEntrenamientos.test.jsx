import { act, renderHook } from "@testing-library/react";
import { usePlanEntrenamientos } from "../hooks/usePlanEntrenamientos";

const rutina = {
  id: "ent-001",
  titulo: "Cardio de resistencia",
  duracionMinutos: 30,
};

beforeEach(() => {
  localStorage.clear();
});

describe("usePlanEntrenamientos", () => {
  test("inicia con el plan vacío", () => {
    const { result } = renderHook(() => usePlanEntrenamientos());
    expect(result.current.plan).toEqual([]);
    expect(result.current.completados).toBe(0);
  });

  test("agrega un entrenamiento", () => {
    const { result } = renderHook(() => usePlanEntrenamientos());
    act(() => result.current.agregarEntrenamiento(rutina));

    expect(result.current.plan).toHaveLength(1);
    expect(result.current.plan[0]).toEqual({
      ...rutina,
      completado: false,
    });
  });

  test("evita entrenamientos duplicados", () => {
    const { result } = renderHook(() => usePlanEntrenamientos());

    act(() => {
      result.current.agregarEntrenamiento(rutina);
      result.current.agregarEntrenamiento(rutina);
    });

    expect(result.current.plan).toHaveLength(1);
  });

  test("marca un entrenamiento como completado", () => {
    const { result } = renderHook(() => usePlanEntrenamientos());

    act(() => result.current.agregarEntrenamiento(rutina));
    act(() => result.current.cambiarCompletado(rutina.id));

    expect(result.current.plan[0].completado).toBe(true);
    expect(result.current.completados).toBe(1);
  });

  test("permite volver a marcarlo como pendiente", () => {
    const { result } = renderHook(() => usePlanEntrenamientos());

    act(() => result.current.agregarEntrenamiento(rutina));
    act(() => result.current.cambiarCompletado(rutina.id));
    act(() => result.current.cambiarCompletado(rutina.id));

    expect(result.current.plan[0].completado).toBe(false);
    expect(result.current.completados).toBe(0);
  });

  test("elimina un entrenamiento", () => {
    const { result } = renderHook(() => usePlanEntrenamientos());

    act(() => result.current.agregarEntrenamiento(rutina));
    act(() => result.current.quitarEntrenamiento(rutina.id));

    expect(result.current.plan).toEqual([]);
  });

  test("conserva el plan al volver a montarse", () => {
    const primero = renderHook(() => usePlanEntrenamientos());

    act(() => primero.result.current.agregarEntrenamiento(rutina));
    primero.unmount();

    const segundo = renderHook(() => usePlanEntrenamientos());

    expect(segundo.result.current.plan).toHaveLength(1);
    expect(segundo.result.current.plan[0].titulo).toBe(rutina.titulo);
  });

  test("tolera datos JSON dañados", () => {
    localStorage.setItem("fitness-plan-entrenamientos", "{invalido");

    const { result } = renderHook(() => usePlanEntrenamientos());

    expect(result.current.plan).toEqual([]);
  });

  test("descarta registros incompletos", () => {
    localStorage.setItem(
      "fitness-plan-entrenamientos",
      JSON.stringify([{ id: "ent-001" }, null, 123]),
    );

    const { result } = renderHook(() => usePlanEntrenamientos());

    expect(result.current.plan).toEqual([]);
  });

  test("ignora operaciones con identificadores inexistentes", () => {
    const { result } = renderHook(() => usePlanEntrenamientos());

    act(() => result.current.agregarEntrenamiento(rutina));
    act(() => result.current.cambiarCompletado("no-existe"));
    act(() => result.current.quitarEntrenamiento("no-existe"));

    expect(result.current.plan).toHaveLength(1);
    expect(result.current.plan[0].completado).toBe(false);
  });
});

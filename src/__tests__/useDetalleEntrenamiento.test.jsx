import { act, renderHook, waitFor } from "@testing-library/react";
import { useDetalleEntrenamiento } from "../hooks/useDetalleEntrenamiento";
import { obtenerDetalleEntrenamiento } from "../services/detallesEntrenamientosService";

jest.mock("../services/detallesEntrenamientosService", () => ({
  obtenerDetalleEntrenamiento: jest.fn(),
}));

const detalle = {
  id: "ent-001",
  titulo: "Cardio de resistencia",
  duracionMinutos: 30,
  caloriasEstimadas: 280,
  ejercicios: [],
};

beforeEach(() => {
  jest.resetAllMocks();
});

describe("useDetalleEntrenamiento", () => {
  test("muestra el estado de carga inicial", () => {
    obtenerDetalleEntrenamiento.mockImplementation(
      () => new Promise(() => {}),
    );

    const { result } = renderHook(() =>
      useDetalleEntrenamiento("ent-001"),
    );

    expect(result.current.estado).toBe("cargando");
    expect(result.current.entrenamiento).toBeNull();
  });

  test("obtiene correctamente los detalles", async () => {
    obtenerDetalleEntrenamiento.mockResolvedValue(detalle);

    const { result } = renderHook(() =>
      useDetalleEntrenamiento("ent-001"),
    );

    await waitFor(() => {
      expect(result.current.estado).toBe("exito");
    });

    expect(result.current.entrenamiento).toEqual(detalle);
    expect(result.current.error).toBe("");
  });

  test("muestra los errores de GraphQL", async () => {
    obtenerDetalleEntrenamiento.mockRejectedValue(
      new Error("Error al consultar GraphQL"),
    );

    const { result } = renderHook(() =>
      useDetalleEntrenamiento("ent-001"),
    );

    await waitFor(() => {
      expect(result.current.estado).toBe("error");
    });

    expect(result.current.error).toBe(
      "Error al consultar GraphQL",
    );
    expect(result.current.entrenamiento).toBeNull();
  });

  test("permite recuperar los detalles al reintentar", async () => {
    obtenerDetalleEntrenamiento
      .mockRejectedValueOnce(new Error("Error temporal"))
      .mockResolvedValueOnce(detalle);

    const { result } = renderHook(() =>
      useDetalleEntrenamiento("ent-001"),
    );

    await waitFor(() => {
      expect(result.current.estado).toBe("error");
    });

    act(() => {
      result.current.reintentar();
    });

    await waitFor(() => {
      expect(result.current.estado).toBe("exito");
    });

    expect(result.current.entrenamiento).toEqual(detalle);
    expect(obtenerDetalleEntrenamiento).toHaveBeenCalledTimes(2);
  });

  test("consulta el entrenamiento nuevo cuando cambia el ID", async () => {
    obtenerDetalleEntrenamiento.mockImplementation((id) =>
      Promise.resolve({ ...detalle, id }),
    );

    const { result, rerender } = renderHook(
      ({ id }) => useDetalleEntrenamiento(id),
      { initialProps: { id: "ent-001" } },
    );

    await waitFor(() => {
      expect(result.current.estado).toBe("exito");
    });

    rerender({ id: "ent-002" });

    expect(result.current.estado).toBe("cargando");

    await waitFor(() => {
      expect(result.current.estado).toBe("exito");
    });

    expect(result.current.entrenamiento.id).toBe("ent-002");
    expect(obtenerDetalleEntrenamiento).toHaveBeenCalledWith(
      "ent-002",
    );
  });

  test("ignora respuestas antiguas después de cambiar el ID", async () => {
    let resolverAnterior;

    obtenerDetalleEntrenamiento
      .mockImplementationOnce(
        () => new Promise((resolve) => {
          resolverAnterior = resolve;
        }),
      )
      .mockResolvedValueOnce({
        ...detalle,
        id: "ent-002",
      });

    const { result, rerender } = renderHook(
      ({ id }) => useDetalleEntrenamiento(id),
      { initialProps: { id: "ent-001" } },
    );

    rerender({ id: "ent-002" });

    await waitFor(() => {
      expect(result.current.estado).toBe("exito");
    });

    await act(async () => {
      resolverAnterior(detalle);
    });

    expect(result.current.entrenamiento.id).toBe("ent-002");
  });
});

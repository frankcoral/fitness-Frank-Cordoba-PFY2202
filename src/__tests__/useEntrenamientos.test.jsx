import { act, renderHook, waitFor } from "@testing-library/react";
import { useEntrenamientos } from "../hooks/useEntrenamientos";
import { obtenerEntrenamientos } from "../services/entrenamientosService";

jest.mock("../services/entrenamientosService", () => ({
  obtenerEntrenamientos: jest.fn(),
}));

const rutina = {
  id: "ent-001",
  titulo: "Cardio de resistencia",
  duracionMinutos: 30,
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("useEntrenamientos", () => {
  test("obtiene y almacena el catálogo correctamente", async () => {
    obtenerEntrenamientos.mockResolvedValue([rutina]);

    const { result } = renderHook(() => useEntrenamientos());

    await waitFor(() => {
      expect(result.current.estado).toBe("exito");
    });

    expect(result.current.entrenamientos).toEqual([rutina]);
    expect(result.current.error).toBe("");
  });

  test("maneja correctamente los errores del servicio", async () => {
    obtenerEntrenamientos.mockRejectedValue(
      new Error("Error de conexión")
    );

    const { result } = renderHook(() => useEntrenamientos());

    await waitFor(() => {
      expect(result.current.estado).toBe("error");
    });

    expect(result.current.error).toBe("Error de conexión");
    expect(result.current.entrenamientos).toEqual([]);
  });

  test("recupera el catálogo después de reintentar", async () => {
    obtenerEntrenamientos
      .mockRejectedValueOnce(new Error("Error temporal"))
      .mockResolvedValueOnce([rutina]);

    const { result } = renderHook(() => useEntrenamientos());

    await waitFor(() => {
      expect(result.current.estado).toBe("error");
    });

    act(() => {
      result.current.reintentar();
    });

    await waitFor(() => {
      expect(result.current.estado).toBe("exito");
    });

    expect(result.current.entrenamientos).toEqual([rutina]);
    expect(obtenerEntrenamientos).toHaveBeenCalledTimes(2);
  });
});

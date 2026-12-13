import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DetalleEntrenamiento from "../pages/DetalleEntrenamiento";
import { useDetalleEntrenamiento } from "../hooks/useDetalleEntrenamiento";
import { PlanEntrenamientosContext } from "../context/PlanEntrenamientosContext";

jest.mock("react-router", () => {
  const React = require("react");

  return {
    useParams: () => ({ id: "ent-006" }),
    Link: ({ to, children, ...props }) =>
      React.createElement("a", { href: to, ...props }, children),
  };
});

jest.mock("../hooks/useDetalleEntrenamiento", () => ({
  useDetalleEntrenamiento: jest.fn(),
}));

const rutina = {
  id: "ent-006",
  titulo: "Cardio para principiantes",
  descripcion: "Una rutina para comenzar.",
  categoria: "Cardio",
  nivel: "Principiante",
  duracionMinutos: 25,
  caloriasEstimadas: 180,
  ejercicios: [
    {
      id: "ej-1",
      nombre: "Marcha en el lugar",
      series: 3,
      repeticiones: "20",
    },
    {
      id: "ej-2",
      nombre: "Pasos laterales",
      series: 2,
      repeticiones: "15",
    },
  ],
};

function mostrarDetalle({
  estado = "exito",
  entrenamiento = rutina,
  error = "",
  plan = [],
} = {}) {
  const reintentar = jest.fn();
  const agregarEntrenamiento = jest.fn();

  useDetalleEntrenamiento.mockReturnValue({
    estado,
    entrenamiento,
    error,
    reintentar,
  });

  render(
    <PlanEntrenamientosContext.Provider
      value={{ plan, agregarEntrenamiento }}
    >
      <DetalleEntrenamiento />
    </PlanEntrenamientosContext.Provider>
  );

  return { reintentar, agregarEntrenamiento };
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("DetalleEntrenamiento", () => {
  test("muestra la carga inicial", () => {
    mostrarDetalle({
      estado: "cargando",
      entrenamiento: null,
    });

    expect(screen.getByRole("status")).toHaveTextContent(
      "Cargando información..."
    );
  });

  test("muestra los datos de GraphQL", () => {
    mostrarDetalle();

    expect(screen.getByRole("heading", {
      name: "Cardio para principiantes",
    })).toBeInTheDocument();

    expect(screen.getByText("25 min")).toBeInTheDocument();
    expect(screen.getByText("180 kcal")).toBeInTheDocument();
    expect(screen.getByText("Principiante")).toBeInTheDocument();

    expect(useDetalleEntrenamiento)
      .toHaveBeenCalledWith("ent-006");
  });

  test("presenta los ejercicios de la rutina", () => {
    mostrarDetalle();

    expect(screen.getByText("2 ejercicios incluidos"))
      .toBeInTheDocument();

    expect(screen.getByText("Marcha en el lugar"))
      .toBeInTheDocument();

    expect(screen.getByText("Pasos laterales"))
      .toBeInTheDocument();
  });

  test("informa cuando no hay ejercicios", () => {
    mostrarDetalle({
      entrenamiento: { ...rutina, ejercicios: [] },
    });

    expect(screen.getByText(
      "No hay ejercicios disponibles para esta rutina."
    )).toBeInTheDocument();
  });

  test("permite agregar la rutina al plan", async () => {
    const usuario = userEvent.setup();
    const { agregarEntrenamiento } = mostrarDetalle();

    await usuario.click(screen.getByRole("button", {
      name: "Agregar a mi plan",
    }));

    expect(agregarEntrenamiento)
      .toHaveBeenCalledWith(rutina);
  });

  test("impide agregar una rutina duplicada", () => {
    mostrarDetalle({
      plan: [{ ...rutina, completado: false }],
    });

    expect(screen.getByRole("button", {
      name: "Ya está en mi plan",
    })).toBeDisabled();
  });

  test("permite reintentar después de un error", async () => {
    const usuario = userEvent.setup();

    const { reintentar } = mostrarDetalle({
      estado: "error",
      entrenamiento: null,
      error: "El servicio GraphQL no está disponible.",
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "El servicio GraphQL no está disponible."
    );

    await usuario.click(screen.getByRole("button", {
      name: "Reintentar consulta",
    }));

    expect(reintentar).toHaveBeenCalledTimes(1);
  });

  test.each([
    ["40 segundos", "3 series · 40 segundos"],
    ["12", "3 series · 12 repeticiones"],
    ["12 por pierna", "3 series · 12 repeticiones por pierna"],
    ["12 repeticiones por pierna", "3 series · 12 repeticiones por pierna"],
  ])("formatea las indicaciones del ejercicio: %s", (repeticiones, esperado) => {
    mostrarDetalle({
      entrenamiento: {
        ...rutina,
        ejercicios: [{ ...rutina.ejercicios[0], repeticiones }],
      },
    });

    expect(screen.getByText(esperado)).toBeInTheDocument();
  });

  test("incluye un enlace para regresar al catálogo", () => {
    mostrarDetalle();

    expect(screen.getByRole("link", {
      name: "← Volver a entrenamientos",
    })).toHaveAttribute("href", "/entrenamientos");
  });
});

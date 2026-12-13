import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import MiPlan from "../pages/MiPlan";
import { PlanEntrenamientosContext } from "../context/PlanEntrenamientosContext";

const rutina = {
  id: "ent-006",
  titulo: "Cardio para principiantes",
  duracionMinutos: 25,
  completado: false,
};

function mostrarPlan(opciones = {}) {
  const contexto = {
    plan: [],
    completados: 0,
    cambiarCompletado: jest.fn(),
    quitarEntrenamiento: jest.fn(),
    ...opciones,
  };

  render(
    <PlanEntrenamientosContext.Provider value={contexto}>
      <MemoryRouter>
        <MiPlan />
      </MemoryRouter>
    </PlanEntrenamientosContext.Provider>
  );

  return contexto;
}

describe("MiPlan", () => {
  test("muestra un mensaje cuando no hay rutinas", () => {
    mostrarPlan();

    expect(screen.getByText("Tu plan está vacío"))
      .toBeInTheDocument();

    expect(screen.getByRole("link", {
      name: "Explorar entrenamientos",
    })).toHaveAttribute("href", "/entrenamientos");
  });

  test("muestra una rutina pendiente y progreso de 0%", () => {
    mostrarPlan({ plan: [rutina] });

    expect(screen.getByText("Cardio para principiantes"))
      .toBeInTheDocument();

    expect(screen.getByText("0% de progreso"))
      .toBeInTheDocument();

    expect(screen.getByRole("checkbox"))
      .not.toBeChecked();
  });

  test("muestra una rutina completada y progreso de 100%", () => {
    mostrarPlan({
      plan: [{ ...rutina, completado: true }],
      completados: 1,
    });

    expect(screen.getByText("100% de progreso"))
      .toBeInTheDocument();

    expect(screen.getByRole("checkbox"))
      .toBeChecked();
  });

  test("calcula el avance parcial de dos rutinas", () => {
    mostrarPlan({
      plan: [
        { ...rutina, completado: true },
        {
          id: "ent-002",
          titulo: "Fuerza de tren superior",
          duracionMinutos: 45,
          completado: false,
        },
      ],
      completados: 1,
    });

    expect(screen.getByText("50% de progreso"))
      .toBeInTheDocument();
  });

  test("permite completar, eliminar y ver detalles", async () => {
    const usuario = userEvent.setup();
    const contexto = mostrarPlan({ plan: [rutina] });

    await usuario.click(screen.getByRole("checkbox"));

    expect(contexto.cambiarCompletado)
      .toHaveBeenCalledWith("ent-006");

    expect(screen.getByRole("link", {
      name: "Ver detalles",
    })).toHaveAttribute(
      "href",
      "/entrenamientos/ent-006"
    );

    await usuario.click(screen.getByRole("button", {
      name: "Eliminar Cardio para principiantes del plan",
    }));

    expect(contexto.quitarEntrenamiento)
      .toHaveBeenCalledWith("ent-006");
  });
});

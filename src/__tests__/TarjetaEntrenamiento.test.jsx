import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import TarjetaEntrenamiento from "../components/molecules/TarjetaEntrenamiento";

const entrenamiento = {
  id: "ent-001",
  titulo: "Cardio de resistencia",
  categoria: "Cardio",
  nivel: "Intermedio",
  descripcion: "Mejora tu resistencia cardiovascular.",
  duracionMinutos: 30,
};

function mostrarTarjeta(datos = entrenamiento) {
  return render(
    <MemoryRouter>
      <TarjetaEntrenamiento entrenamiento={datos} />
    </MemoryRouter>
  );
}

describe("TarjetaEntrenamiento", () => {
  test("muestra la información del entrenamiento", () => {
    mostrarTarjeta();

    expect(screen.getByRole("heading", {
      name: "Cardio de resistencia",
    })).toBeInTheDocument();

    expect(screen.getByText("Cardio")).toBeInTheDocument();
    expect(screen.getByText("Intermedio")).toBeInTheDocument();
    expect(screen.getByText("30 min")).toBeInTheDocument();
  });

  test("incluye la descripción", () => {
    mostrarTarjeta();

    expect(screen.getByText(
      "Mejora tu resistencia cardiovascular."
    )).toBeInTheDocument();
  });

  test("genera el enlace con el ID del entrenamiento", () => {
    mostrarTarjeta();

    expect(screen.getByRole("link", {
      name: "Ver detalles de Cardio de resistencia",
    })).toHaveAttribute("href", "/entrenamientos/ent-001");
  });

  test("codifica identificadores especiales en la ruta", () => {
    mostrarTarjeta({
      ...entrenamiento,
      id: "rutina especial",
    });

    expect(screen.getByRole("link", {
      name: "Ver detalles de Cardio de resistencia",
    })).toHaveAttribute(
      "href",
      "/entrenamientos/rutina%20especial"
    );
  });
});

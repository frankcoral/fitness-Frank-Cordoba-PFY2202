import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Entrenamientos from "../pages/Entrenamientos";
import { useEntrenamientos } from "../hooks/useEntrenamientos";

jest.mock("../hooks/useEntrenamientos", () => ({
  useEntrenamientos: jest.fn(),
}));

const rutina = {
  id: "ent-001",
  titulo: "Cardio de resistencia",
  descripcion: "Mejora tu resistencia cardiovascular.",
  duracionMinutos: 30,
  categoria: "Cardio",
  nivel: "Intermedio",
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("Pantalla Entrenamientos", () => {
  test("muestra el indicador de carga", () => {
    useEntrenamientos.mockReturnValue({
      entrenamientos: [],
      estado: "cargando",
      error: "",
      reintentar: jest.fn(),
    });

    render(<Entrenamientos />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Cargando información..."
    );
  });

  test("presenta los entrenamientos disponibles", () => {
    useEntrenamientos.mockReturnValue({
      entrenamientos: [
        rutina,
        {
          ...rutina,
          id: "ent-002",
          titulo: "Fuerza de tren superior",
        },
      ],
      estado: "exito",
      error: "",
      reintentar: jest.fn(),
    });

    render(<Entrenamientos />);

    expect(screen.getByText("Cardio de resistencia"))
      .toBeInTheDocument();
    expect(screen.getByText("Fuerza de tren superior"))
      .toBeInTheDocument();
    expect(screen.getByText("2 entrenamientos disponibles"))
      .toBeInTheDocument();
  });

  test("utiliza el singular cuando hay una rutina", () => {
    useEntrenamientos.mockReturnValue({
      entrenamientos: [rutina],
      estado: "exito",
      error: "",
      reintentar: jest.fn(),
    });

    render(<Entrenamientos />);

    expect(screen.getByText("1 entrenamiento disponible"))
      .toBeInTheDocument();
  });

  test("informa cuando el catálogo está vacío", () => {
    useEntrenamientos.mockReturnValue({
      entrenamientos: [],
      estado: "exito",
      error: "",
      reintentar: jest.fn(),
    });

    render(<Entrenamientos />);

    expect(screen.getByText(
      "Todavía no hay entrenamientos disponibles."
    )).toBeInTheDocument();
  });

  test("permite reintentar cuando ocurre un error", async () => {
    const reintentar = jest.fn();

    useEntrenamientos.mockReturnValue({
      entrenamientos: [],
      estado: "error",
      error: "El servicio no está disponible.",
      reintentar,
    });

    render(<Entrenamientos />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "El servicio no está disponible."
    );

    await userEvent.click(
      screen.getByRole("button", {
        name: "Reintentar consulta",
      })
    );

    expect(reintentar).toHaveBeenCalledTimes(1);
  });
});

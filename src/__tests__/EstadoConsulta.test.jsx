import { describe, expect, jest, test } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EstadoConsulta from "../components/common/EstadoConsulta";

describe("EstadoConsulta", () => {
  test("muestra un indicador mientras carga", () => {
    render(<EstadoConsulta estado="cargando" />);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Cargando información..."
    );
  });

  test("muestra un error y permite reintentar", async () => {
    const usuario = userEvent.setup();
    const reintentar = jest.fn();

    render(
      <EstadoConsulta
        estado="error"
        error="Error al consultar entrenamientos"
        reintentar={reintentar}
      />
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Error al consultar entrenamientos"
    );

    await usuario.click(
      screen.getByRole("button", { name: "Reintentar consulta" })
    );

    expect(reintentar).toHaveBeenCalledTimes(1);
  });

  test("muestra el estado vacío", () => {
    render(<EstadoConsulta estado="exito" vacio />);
    expect(screen.getByRole("status")).toHaveTextContent(
      "No hay resultados disponibles."
    );
  });

  test("no muestra mensajes cuando todo está correcto", () => {
    const { container } = render(
      <EstadoConsulta estado="exito" />
    );
    expect(container).toBeEmptyDOMElement();
  });
});

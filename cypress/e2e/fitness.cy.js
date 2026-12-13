describe("Fitness - recorridos completos", () => {
  beforeEach(() => {
    cy.visit("/fitness-Frank-Cordoba-PFY2202/#/entrenamientos", {
      onBeforeLoad(ventana) {
        ventana.localStorage.clear();
      },
    });

    cy.contains("h2", "Entrenamientos disponibles")
      .should("be.visible");
  });

  function abrirPrimeraRutina() {
    cy.get(".tarjeta-entrenamiento")
      .first()
      .contains("Ver entrenamiento")
      .click();

    cy.contains("h1", "Cardio de resistencia")
      .should("be.visible");
  }

  function guardarPrimeraRutina() {
    abrirPrimeraRutina();

    cy.contains("button", "Agregar a mi plan")
      .click();
  }

  it("muestra los seis entrenamientos del catálogo REST", () => {
    cy.get(".tarjeta-entrenamiento")
      .should("have.length", 6);

    cy.contains("Cardio de resistencia")
      .should("be.visible");

    cy.contains("Cardio para principiantes")
      .should("be.visible");
  });

  it("consulta los detalles y ejercicios mediante GraphQL", () => {
    abrirPrimeraRutina();

    cy.location("hash")
      .should("eq", "#/entrenamientos/ent-001");

    cy.contains("280 kcal")
      .should("be.visible");

    cy.contains("Jumping jacks")
      .should("be.visible");

    cy.contains("Mountain climbers")
      .should("be.visible");
  });

  it("agrega un entrenamiento y evita duplicados", () => {
    guardarPrimeraRutina();

    cy.contains("button", "Ya está en mi plan")
      .should("be.disabled");

    cy.contains("nav a", "Mi plan")
      .click();

    cy.contains("h3", "Cardio de resistencia")
      .should("be.visible");
  });

  it("registra el progreso y lo conserva al actualizar", () => {
    guardarPrimeraRutina();

    cy.contains("nav a", "Mi plan")
      .click();

    cy.get('input[type="checkbox"]')
      .check();

    cy.contains("100% de progreso")
      .should("be.visible");

    cy.reload();

    cy.get('input[type="checkbox"]')
      .should("be.checked");

    cy.contains("100% de progreso")
      .should("be.visible");
  });

  it("elimina una rutina del plan", () => {
    guardarPrimeraRutina();

    cy.contains("nav a", "Mi plan")
      .click();

    cy.contains(
      "button",
      "Eliminar"
    ).click();

    cy.contains("Tu plan está vacío")
      .should("be.visible");
  });
});



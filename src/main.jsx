import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import PlanEntrenamientosProvider from "./context/PlanEntrenamientosProvider";

async function iniciarAplicacion() {
  const { worker } = await import("./mocks/browser");

  await worker.start({
    serviceWorker: {
      url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
    },
    onUnhandledFrame: "bypass",
  });

  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <PlanEntrenamientosProvider>
        <App />
      </PlanEntrenamientosProvider>
    </StrictMode>,
  );
}

iniciarAplicacion().catch((error) => {
  console.error("Error al iniciar Fitness:", error);
  document.getElementById("root").textContent =
    "No se pudo iniciar la aplicación. Recarga la página.";
});

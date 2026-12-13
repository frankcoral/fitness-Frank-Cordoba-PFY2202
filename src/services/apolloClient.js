import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
} from "@apollo/client";
import { RetryLink } from "@apollo/client/link/retry";

const TIEMPO_LIMITE_MS = 8000;

async function fetchConTimeout(url, opciones = {}) {
  const controller = new AbortController();

  const temporizador = setTimeout(() => {
    controller.abort();
  }, TIEMPO_LIMITE_MS);

  const cancelar = () => {
    controller.abort(opciones.signal?.reason);
  };

  if (opciones.signal?.aborted) {
    cancelar();
  } else {
    opciones.signal?.addEventListener("abort", cancelar, {
      once: true,
    });
  }

  try {
    return await fetch(url, {
      ...opciones,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(temporizador);
    opciones.signal?.removeEventListener("abort", cancelar);
  }
}

const retryLink = new RetryLink({
  attempts: {
    max: 2,
  },
  delay: {
    initial: 300,
    max: 1000,
    jitter: false,
  },
});

const httpLink = new HttpLink({
  uri: `${import.meta.env.BASE_URL}graphql`,
  fetch: fetchConTimeout,
});

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([retryLink, httpLink]),
  cache: new InMemoryCache(),
  defaultOptions: {
    query: {
      fetchPolicy: "network-only",
      errorPolicy: "none",
    },
    watchQuery: {
      errorPolicy: "none",
    },
  },
});

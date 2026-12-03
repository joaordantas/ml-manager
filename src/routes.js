// Endereço (URL) de cada página. Ter tudo num lugar só evita digitar
// "/produtos/..." espalhado pelo código.
export const PATHS = {
  dashboard: "/",
  products: "/produtos",
  newProduct: "/produtos/novo",
  settings: "/premissas",
};

// Converte o nome de uma página em URL. Páginas de um produto precisam do id.
// "simulator" agora abre a Análise, que juntou Detalhes e Simulador.
export function pathFor(page, productId) {
  const id = productId ? encodeURIComponent(productId) : "";

  if (page === "product-details" || page === "simulator") {
    return id ? `/produtos/${id}` : PATHS.products;
  }
  return PATHS[page] ?? PATHS.dashboard;
}

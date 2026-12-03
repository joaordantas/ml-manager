// Endereço (URL) de cada página. Ter tudo num lugar só evita digitar
// "/produtos/..." espalhado pelo código.
export const PATHS = {
  dashboard: "/",
  products: "/produtos",
  settings: "/premissas",
};

// Converte os nomes antigos de página (usados pelos componentes em
// onNavigate) em URL. Páginas de um produto precisam do id.
export function pathFor(page, productId) {
  const id = productId ? encodeURIComponent(productId) : "";

  if (page === "product-details") return id ? `/produtos/${id}` : PATHS.products;
  if (page === "simulator") return id ? `/simulador/${id}` : "/simulador";
  return PATHS[page] ?? PATHS.dashboard;
}

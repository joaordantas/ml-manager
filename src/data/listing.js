// Rascunho de anúncio. É só texto guardado no navegador: o app NÃO publica
// nada. Fica separado de products.js para evitar importação circular.

// Itens genéricos de conferência. Não são regras oficiais do Mercado Livre:
// servem para lembrar o que verificar antes de publicar manualmente.
export const LISTING_CHECKLIST = [
  { key: "precoConferido", label: "Preço conferido na Análise (lucro e margem)" },
  { key: "taxasConferidas", label: "Comissão e frete conferidos na fonte oficial" },
  { key: "fotos", label: "Fotos próprias ou com permissão de uso" },
  { key: "fichaTecnica", label: "Ficha técnica preenchida (marca, modelo, medidas)" },
  { key: "estoque", label: "Estoque ou prazo do fornecedor confirmado" },
  { key: "regras", label: "Produto permitido pelas regras do marketplace" },
  { key: "semPromessas", label: "Título e descrição sem promessas que não posso cumprir" },
];

export function normalizeListing(listing) {
  const safe = listing && typeof listing === "object" ? listing : {};
  const checklist = safe.checklist && typeof safe.checklist === "object" ? safe.checklist : {};

  return {
    title: typeof safe.title === "string" ? safe.title : "",
    description: typeof safe.description === "string" ? safe.description : "",
    checklist: Object.fromEntries(LISTING_CHECKLIST.map(({ key }) => [key, checklist[key] === true])),
    updatedAt: typeof safe.updatedAt === "string" ? safe.updatedAt : "",
  };
}

export function hasListingDraft(listing) {
  return Boolean(listing && (listing.title.trim() || listing.description.trim()));
}

export function checklistProgress(listing) {
  const done = LISTING_CHECKLIST.filter(({ key }) => listing.checklist[key]).length;
  return { done, total: LISTING_CHECKLIST.length };
}

// Ponto de partida a partir do produto. Os [colchetes] são lacunas para o
// usuário preencher: o app não inventa características do produto.
export function listingTemplate(product) {
  return {
    title: product.name,
    description: [
      `${product.name}`,
      "",
      "O que é:",
      "[descreva o produto em 1 ou 2 frases]",
      "",
      "Características:",
      "- Marca: [marca]",
      "- Modelo: [modelo]",
      "- Medidas/peso: [medidas]",
      "- Material: [material]",
      "",
      "O que vem na embalagem:",
      "- [item]",
      "",
      "Prazo de envio: [prazo confirmado com o fornecedor]",
    ].join("\n"),
  };
}

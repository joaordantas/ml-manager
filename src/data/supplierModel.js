// Formato de um fornecedor. Fica separado de suppliers.js para que
// products.js possa usá-lo sem criar importação circular.

// Fornecedor de um produto, cadastrado à mão (sem integração).
// unitCost:        preço que o fornecedor cobra por unidade
// inboundShipping: frete do fornecedor até você, por unidade (0 se ele envia
//                  direto ao cliente e o frete ao cliente já está no produto)
// leadTimeDays:    prazo até o produto chegar (ao cliente ou a você)
// minOrder:        pedido mínimo, em unidades

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function normalizeSupplier(item = {}) {
  return {
    id: item.id || crypto.randomUUID(),
    name: typeof item.name === "string" ? item.name : "",
    unitCost: toNumber(item.unitCost),
    inboundShipping: toNumber(item.inboundShipping),
    leadTimeDays: toNumber(item.leadTimeDays),
    minOrder: Math.max(1, toNumber(item.minOrder) || 1),
    link: typeof item.link === "string" ? item.link : "",
    notes: typeof item.notes === "string" ? item.notes : "",
  };
}

export function normalizeSuppliers(items) {
  return Array.isArray(items)
    ? items.filter((item) => item && typeof item === "object").map(normalizeSupplier)
    : [];
}

import { calculateProduct } from "./products";

export { normalizeSupplier, normalizeSuppliers } from "./supplierModel";

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

// Custo do produto se comprar deste fornecedor.
export function supplierUnitCost(supplier) {
  return toNumber(supplier.unitCost) + toNumber(supplier.inboundShipping);
}

// Como fica o produto (no preço atual) com este fornecedor.
export function supplierScenario(product, supplier, options = {}) {
  const unitCost = supplierUnitCost(supplier);
  const metrics = calculateProduct({ ...product, productCost: unitCost }, product.price, options);
  return {
    unitCost,
    // Dinheiro para fazer o primeiro pedido.
    upfrontCapital: unitCost * Math.max(1, toNumber(supplier.minOrder) || 1),
    metrics,
  };
}

// Links só podem ser http(s): evita "javascript:..." vindo de um backup.
export function safeLink(link) {
  try {
    const url = new URL(link);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

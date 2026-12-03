import { describe, expect, it } from "vitest";
import { normalizeProduct } from "./products";
import { normalizeSuppliers, safeLink, supplierScenario } from "./suppliers";

// Caso de referência, com o custo do produto vindo do fornecedor.
const product = {
  name: "Ref",
  price: 100,
  productCost: 35,
  shippingCost: 15,
  adFee: 18,
  taxes: 20,
  commissionRate: 15,
  paymentRate: 0,
};

describe("supplierScenario", () => {
  it("troca o custo do produto por preço + frete do fornecedor", () => {
    const { unitCost, metrics } = supplierScenario(product, { unitCost: 30, inboundShipping: 5 });
    expect(unitCost).toBe(35);
    expect(metrics.profit).toBeCloseTo(-3, 10); // igual ao caso de referência
  });

  it("fornecedor mais barato aumenta o lucro na mesma medida", () => {
    const { metrics } = supplierScenario(product, { unitCost: 25, inboundShipping: 0 });
    expect(metrics.profit).toBeCloseTo(7, 10);
  });

  it("capital inicial = custo unitário × pedido mínimo", () => {
    expect(supplierScenario(product, { unitCost: 10, inboundShipping: 2, minOrder: 50 }).upfrontCapital).toBe(600);
  });
});

describe("normalização", () => {
  it("produto antigo ganha lista vazia de fornecedores", () => {
    expect(normalizeProduct({ name: "X" }).suppliers).toEqual([]);
  });

  it("pedido mínimo nunca é menor que 1 e itens inválidos saem", () => {
    const [supplier, ...rest] = normalizeSuppliers([{ name: "A", minOrder: 0 }, null, "x"]);
    expect(supplier.minOrder).toBe(1);
    expect(rest).toEqual([]);
  });
});

describe("safeLink", () => {
  it("aceita só http e https", () => {
    expect(safeLink("https://exemplo.com/p")).toBe("https://exemplo.com/p");
    expect(safeLink("javascript:alert(1)")).toBeNull();
    expect(safeLink("não é link")).toBeNull();
  });
});

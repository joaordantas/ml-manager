import { describe, expect, it } from "vitest";
import {
  buildSimulationRows,
  calculateProduct,
  defaultProducts,
  formatCurrency,
  getStatus,
  normalizeProduct,
  priceForMargin,
  priceForProfit,
  roundUpToCents,
  summarizeProducts,
} from "./products";

// Caso de referência, o mesmo do protótipo em Python.
const reference = {
  price: 100,
  productCost: 35,
  shippingCost: 15,
  packagingCost: 0,
  adFee: 18,
  taxes: 20,
  commissionRate: 15,
  paymentRate: 0,
};

describe("calculateProduct: caso de referência", () => {
  it("dá lucro de -3 e margem de -3%", () => {
    const result = calculateProduct(reference);
    expect(result.profit).toBeCloseTo(-3, 10);
    expect(result.margin).toBeCloseTo(-3, 10);
    expect(result.status).toBe("Prejuízo");
  });

  it("precisa de R$ 135,39 para margem de 20% (arredondado para cima)", () => {
    expect(priceForMargin(reference, 20)).toBe(135.39);
  });

  it("no preço mínimo a margem é pelo menos a pedida", () => {
    const price = priceForMargin(reference, 20);
    expect(calculateProduct(reference, price).margin).toBeGreaterThanOrEqual(20);
  });
});

describe("priceForMargin e priceForProfit", () => {
  it("margem 0 é o ponto de equilíbrio: lucro não fica negativo", () => {
    const price = priceForMargin(reference, 0);
    expect(calculateProduct(reference, price).profit).toBeGreaterThanOrEqual(0);
    // e um centavo a menos já dá prejuízo
    expect(calculateProduct(reference, price - 0.01).profit).toBeLessThan(0);
  });

  it("retorna null quando taxas + margem chegam a 100%", () => {
    expect(priceForMargin({ ...reference, commissionRate: 85 }, 15)).toBeNull();
    expect(priceForMargin({ ...reference, commissionRate: 100 }, 0)).toBeNull();
    expect(priceForProfit({ ...reference, commissionRate: 100 }, 10)).toBeNull();
  });

  it("garante o lucro mínimo pedido", () => {
    const price = priceForProfit(reference, 10);
    expect(calculateProduct(reference, price).profit).toBeGreaterThanOrEqual(10);
  });

  it("aceita valores vindos de inputs (texto e vazio)", () => {
    const fromInputs = { ...reference, productCost: "35", taxes: "20", packagingCost: "" };
    expect(priceForMargin(fromInputs, "20")).toBe(135.39);
  });
});

describe("roundUpToCents", () => {
  it("arredonda para cima", () => {
    expect(roundUpToCents(135.3846)).toBe(135.39);
    expect(roundUpToCents(10.001)).toBe(10.01);
  });

  it("não soma um centavo por erro de ponto flutuante", () => {
    // 0.1 + 0.2 = 0.30000000000000004 em ponto flutuante
    expect(roundUpToCents(0.1 + 0.2)).toBe(0.3);
    expect(roundUpToCents(12.34)).toBe(12.34);
  });
});

describe("status", () => {
  it("segue os limites: prejuízo < 0, margem baixa < 10%", () => {
    expect(getStatus(-0.01, -1)).toBe("Prejuízo");
    expect(getStatus(0, 0)).toBe("Margem baixa");
    expect(getStatus(5, 9.99)).toBe("Margem baixa");
    expect(getStatus(5, 10)).toBe("Lucrativo");
  });
});

describe("casos-limite", () => {
  it("preço 0 não quebra (margem 0, prejuízo se houver custo)", () => {
    const result = calculateProduct({ ...reference, price: 0 });
    expect(result.margin).toBe(0);
    expect(result.status).toBe("Prejuízo");
  });

  it("produto vazio dá tudo zero", () => {
    const result = calculateProduct({});
    expect(result.profit).toBe(0);
    expect(result.totalCosts).toBe(0);
  });

  it("margem-alvo é configurável", () => {
    expect(calculateProduct(reference, 100, { targetMargin: 30 }).targetMarginPrice).toBe(
      priceForMargin(reference, 30)
    );
  });
});

describe("formatCurrency", () => {
  it("mostra traço quando o preço não pode ser calculado", () => {
    expect(formatCurrency(null)).toBe("—");
  });
});

describe("normalizeProduct", () => {
  it("reconhece exemplos salvos antes do campo isExample", () => {
    const oldSaved = { ...defaultProducts[0] };
    delete oldSaved.isExample;
    expect(normalizeProduct(oldSaved).isExample).toBe(true);
  });

  it("não marca produtos do usuário como exemplo", () => {
    expect(normalizeProduct({ id: "abc-uuid", name: "Meu" }).isExample).toBe(false);
  });

  it("respeita isExample: false salvo explicitamente", () => {
    expect(normalizeProduct({ ...defaultProducts[0], isExample: false }).isExample).toBe(false);
  });
});

describe("summarizeProducts", () => {
  it("conta status dos exemplos", () => {
    const summary = summarizeProducts(defaultProducts.map(normalizeProduct));
    expect(summary.totalProducts).toBe(8);
    expect(summary.loss).toHaveLength(2);
    expect(summary.lowMargin).toHaveLength(3);
    expect(summary.profitable).toHaveLength(3);
  });

  it("lista vazia não divide por zero", () => {
    expect(summarizeProducts([]).averageMargin).toBe(0);
  });
});

describe("buildSimulationRows", () => {
  const lossProduct = defaultProducts.find((product) => product.id === "doce-de-leite");

  it("produto com prejuízo recebe um preço-alvo acima do atual", () => {
    const rows = buildSimulationRows(lossProduct);
    const targetRow = rows.find((row) => row.isTarget);
    expect(targetRow.price).toBeGreaterThan(lossProduct.price);
    expect(targetRow.margin).toBeGreaterThanOrEqual(20);
  });

  it("inclui o preço atual, o equilíbrio e o alvo, em ordem crescente", () => {
    const rows = buildSimulationRows(reference);
    expect(rows.some((row) => row.isCurrent)).toBe(true);
    expect(rows.some((row) => row.isBreakEven)).toBe(true);
    expect(rows.some((row) => row.isTarget)).toBe(true);
    const prices = rows.map((row) => row.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it("produto com margem alta tem alvo abaixo do atual (salvar baixaria o preço)", () => {
    const rich = { ...reference, price: 300 };
    const targetRow = buildSimulationRows(rich).find((row) => row.isTarget);
    expect(targetRow.price).toBeLessThan(300);
  });

  it("segue a margem-alvo escolhida", () => {
    const rows = buildSimulationRows(reference, { targetMargin: 30 });
    expect(rows.find((row) => row.isTarget).price).toBe(priceForMargin(reference, 30));
  });

  it("taxas impossíveis não geram linha de alvo", () => {
    const rows = buildSimulationRows({ ...reference, commissionRate: 100 });
    expect(rows.some((row) => row.isTarget)).toBe(false);
  });
});

describe("buildSimulationRows: espaçamento", () => {
  it("não coloca pontos da faixa colados nos preços-chave", () => {
    const product = defaultProducts.find((item) => item.id === "doce-de-leite");
    const rows = buildSimulationRows(product);
    const target = rows.find((row) => row.isTarget).price;
    const neighbors = rows.filter((row) => !row.isTarget && Math.abs(row.price - target) < 1);
    expect(neighbors).toHaveLength(0);
  });
});

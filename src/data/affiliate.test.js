import { describe, expect, it } from "vitest";
import { calculateAffiliate, isCommissionVerified, normalizeAffiliate } from "./affiliate";

// Casos calculados à mão. CONFIRA no seu protótipo em Python antes de
// confiar: a fórmula está no topo de affiliate.js.
// Preço 100, comissão 10% => R$ 10 por venda.
// 1.000 cliques × 2% de conversão = 20 vendas => R$ 200 de receita.
const base = {
  name: "Garrafa",
  price: 100,
  commissionRate: 10,
  clicks: 1000,
  conversionRate: 2,
  trafficType: "pago",
  cpc: 0.15,
  otherCosts: 0,
};

describe("calculateAffiliate", () => {
  it("tráfego pago: lucro = receita − cliques × CPC", () => {
    const result = calculateAffiliate(base);
    expect(result.commissionPerSale).toBeCloseTo(10, 10);
    expect(result.sales).toBeCloseTo(20, 10);
    expect(result.revenue).toBeCloseTo(200, 10);
    expect(result.trafficCost).toBeCloseTo(150, 10);
    expect(result.profit).toBeCloseTo(50, 10);
    expect(result.margin).toBeCloseTo(25, 10);
    expect(result.roi).toBeCloseTo((50 / 150) * 100, 10);
  });

  it("EPC e CPC máximo: pagar o CPC máximo zera o lucro", () => {
    const result = calculateAffiliate({ ...base, otherCosts: 30 });
    expect(result.epc).toBeCloseTo(0.2, 10); // R$ 10 × 2%
    expect(result.maxCpc).toBeCloseTo(0.17, 10); // 0,20 − 30/1000
    const atMax = calculateAffiliate({ ...base, otherCosts: 30, cpc: result.maxCpc });
    expect(atMax.profit).toBeCloseTo(0, 10);
  });

  it("CPC acima do EPC dá prejuízo", () => {
    expect(calculateAffiliate({ ...base, cpc: 0.25 }).status).toBe("Prejuízo");
  });

  it("tráfego orgânico ignora o CPC", () => {
    const result = calculateAffiliate({ ...base, trafficType: "organico", cpc: 99, otherCosts: 40 });
    expect(result.trafficCost).toBe(0);
    expect(result.profit).toBeCloseTo(160, 10);
    expect(result.roi).toBeNull();
  });

  it("sem cliques não divide por zero", () => {
    const result = calculateAffiliate({ ...base, clicks: 0 });
    expect(result.profit).toBe(0);
    expect(result.maxCpc).toBeNull();
    expect(result.margin).toBe(0);
  });

  it("limite de margem baixa vem das Premissas", () => {
    // margem 25%
    expect(calculateAffiliate(base, { lowMarginThreshold: 30 }).status).toBe("Margem baixa");
  });
});

describe("normalizeAffiliate", () => {
  it("preenche padrões sem inventar comissão", () => {
    const item = normalizeAffiliate({ name: "X" });
    expect(item.commissionRate).toBe(0);
    expect(item.trafficType).toBe("pago");
    expect(item.productId).toBeNull();
    expect(isCommissionVerified(item)).toBe(false);
  });
});

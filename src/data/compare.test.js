import { describe, expect, it } from "vitest";
import { bestIndexes, compareProducts } from "./compare";

describe("bestIndexes", () => {
  it("maior ou menor ganha", () => {
    expect(bestIndexes([1, 3, 2], "max")).toEqual([1]);
    expect(bestIndexes([1, 3, 2], "min")).toEqual([0]);
  });

  it("empate parcial marca os dois; empate total não marca ninguém", () => {
    expect(bestIndexes([3, 3, 1], "max")).toEqual([0, 1]);
    expect(bestIndexes([2, 2], "max")).toEqual([]);
  });

  it("null nunca ganha e linha sem critério não tem melhor", () => {
    expect(bestIndexes([null, 5, 4], "min")).toEqual([2]);
    expect(bestIndexes([1, 2], null)).toEqual([]);
  });
});

describe("compareProducts", () => {
  const a = { name: "A", price: 100, productCost: 50, sales30d: 10 };
  const b = { name: "B", price: 100, productCost: 70, sales30d: 30 };

  it("aponta o melhor lucro por venda e o melhor lucro do mês", () => {
    const { rows } = compareProducts([a, b]);
    const byKey = Object.fromEntries(rows.map((row) => [row.key, row]));
    expect(byKey.profit.best).toEqual([0]); // A: 50 por venda
    expect(byKey.profit30d.best).toEqual([1]); // B: 30 x 30 = 900 > 500
    expect(byKey.price.best).toEqual([]);
  });
});

describe("linhas sem 'melhor'", () => {
  it("custos e preços de referência não são comparados entre produtos", () => {
    const cheap = { name: "Barato", price: 20, productCost: 15 };
    const pricey = { name: "Caro", price: 200, productCost: 100 };
    const { rows } = compareProducts([cheap, pricey]);
    for (const key of ["totalCosts", "breakEven", "targetMarginPrice"]) {
      expect(rows.find((row) => row.key === key).best).toEqual([]);
    }
  });
});

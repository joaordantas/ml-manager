import { calculateProduct } from "./products";

// Linhas da tabela de comparação. `better` diz qual valor é melhor:
// "max" (maior ganha), "min" (menor ganha) ou null (não há melhor).
// Custos e preços de equilíbrio/alvo NÃO têm "melhor": entre produtos de
// preços diferentes, o mais barato sempre "ganharia", o que engana.
export const COMPARE_ROWS = [
  { key: "price", label: "Preço de venda", format: "currency", better: null },
  { key: "totalCosts", label: "Custos por venda", format: "currency", better: null },
  { key: "profit", label: "Lucro por venda", format: "currency", better: "max" },
  { key: "margin", label: "Margem", format: "percent", better: "max" },
  { key: "breakEven", label: "Ponto de equilíbrio", format: "currency", better: null },
  { key: "targetMarginPrice", label: "Preço para a margem-alvo", format: "currency", better: null },
  { key: "profit30d", label: "Lucro estimado (30 dias)", format: "currency", better: "max" },
];

// Índices dos produtos com o melhor valor (pode haver empate).
// Valores null (ex.: preço impossível) nunca ganham.
export function bestIndexes(values, better) {
  if (!better) return [];
  const valid = values.filter((value) => value !== null && Number.isFinite(value));
  if (valid.length < 2) return [];
  const target = better === "max" ? Math.max(...valid) : Math.min(...valid);
  // Se todos empatam, ninguém é "melhor".
  if (valid.every((value) => value === target)) return [];
  return values.flatMap((value, index) => (value === target ? [index] : []));
}

export function compareProducts(products, options = {}) {
  const metrics = products.map((product) => calculateProduct(product, product.price, options));

  return {
    metrics,
    rows: COMPARE_ROWS.map((row) => {
      const values = metrics.map((item) => item[row.key]);
      return { ...row, values, best: bestIndexes(values, row.better) };
    }),
  };
}

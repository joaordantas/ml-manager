export const STORAGE_KEY = "ml-manager-products";

export const defaultProducts = [
  {
    id: "kit-festa",
    emoji: "🎁",
    name: "Kit Festa 10 Pessoas",
    code: "#MLB1234567890",
    category: "Festas",
    mlCategory: "Festas e Eventos",
    adType: "Clássico",
    statusMl: "Ativo",
    createdAt: "10/02/2026",
    price: 159.9,
    productCost: 78,
    shippingCost: 18,
    packagingCost: 3.5,
    adFee: 4.5,
    commissionRate: 16,
    paymentRate: 3.49,
    taxes: 0,
    sales30d: 45,
  },
  {
    id: "garrafa-termica",
    emoji: "🧴",
    name: "Garrafa Térmica 1L",
    code: "#MLB9876543210",
    category: "Casa e Decoração",
    mlCategory: "Casa e Decoração › Garrafas",
    adType: "Clássico",
    statusMl: "Ativo",
    createdAt: "02/04/2026",
    price: 89.9,
    productCost: 39,
    shippingCost: 12,
    packagingCost: 2.5,
    adFee: 3,
    commissionRate: 16,
    paymentRate: 3.49,
    taxes: 0,
    sales30d: 38,
  },
  {
    id: "caneca-premium",
    emoji: "☕",
    name: "Caneca Premium",
    code: "#MLB4567891230",
    category: "Casa e Decoração",
    mlCategory: "Casa e Decoração › Canecas",
    adType: "Clássico",
    statusMl: "Ativo",
    createdAt: "18/03/2026",
    price: 49.9,
    productCost: 18,
    shippingCost: 8,
    packagingCost: 2,
    adFee: 2,
    commissionRate: 16,
    paymentRate: 3.49,
    taxes: 0,
    sales30d: 62,
  },
  {
    id: "squeeze",
    emoji: "🥤",
    name: "Squeeze 750ml",
    code: "#MLB3216549870",
    category: "Esportes",
    mlCategory: "Esportes › Garrafas",
    adType: "Clássico",
    statusMl: "Ativo",
    createdAt: "12/04/2026",
    price: 39.9,
    productCost: 16,
    shippingCost: 9,
    packagingCost: 1.5,
    adFee: 2,
    commissionRate: 16,
    paymentRate: 3.49,
    taxes: 0,
    sales30d: 27,
  },
  {
    id: "quadro-decorativo",
    emoji: "🖼️",
    name: "Quadro Decorativo",
    code: "#MLB7891234560",
    category: "Casa e Decoração",
    mlCategory: "Casa e Decoração › Quadros",
    adType: "Clássico",
    statusMl: "Ativo",
    createdAt: "20/01/2026",
    price: 69.9,
    productCost: 37,
    shippingCost: 14,
    packagingCost: 4,
    adFee: 3,
    commissionRate: 16,
    paymentRate: 3.49,
    taxes: 0,
    sales30d: 14,
  },
  {
    id: "doce-de-leite",
    emoji: "🍯",
    name: "Doce de Leite 500g",
    code: "#MLB1597534860",
    category: "Alimentos",
    mlCategory: "Alimentos e Bebidas › Doces",
    adType: "Clássico",
    statusMl: "Ativo",
    createdAt: "15/03/2026",
    price: 39.9,
    productCost: 17,
    shippingCost: 15,
    packagingCost: 2,
    adFee: 2.4,
    commissionRate: 16,
    paymentRate: 3.49,
    taxes: 0,
    sales30d: 31,
  },
  {
    id: "kit-canecas",
    emoji: "☕",
    name: "Kit 3 Canecas Personalizadas",
    code: "#MLB7531594860",
    category: "Casa e Decoração",
    mlCategory: "Casa e Decoração › Canecas",
    adType: "Clássico",
    statusMl: "Ativo",
    createdAt: "03/05/2026",
    price: 129.9,
    productCost: 72,
    shippingCost: 20,
    packagingCost: 5,
    adFee: 4,
    commissionRate: 16,
    paymentRate: 3.49,
    taxes: 0,
    sales30d: 19,
  },
  {
    id: "pasta-amendoim",
    emoji: "🥜",
    name: "Pasta de Amendoim 500g",
    code: "#MLB8529637410",
    category: "Alimentos",
    mlCategory: "Alimentos e Bebidas › Pastas",
    adType: "Clássico",
    statusMl: "Ativo",
    createdAt: "26/04/2026",
    price: 34.9,
    productCost: 14,
    shippingCost: 10,
    packagingCost: 1.8,
    adFee: 2,
    commissionRate: 16,
    paymentRate: 3.49,
    taxes: 0,
    sales30d: 8,
  },
].map((product) => ({ ...product, isExample: true }));

// Produtos salvos antes desta marcação não têm `isExample`.
// Como os exemplos têm ids fixos ("kit-festa"…) e os criados pelo usuário
// recebem um UUID, dá para reconhecê-los pelo id sem mudar o formato salvo.
const exampleIds = new Set(defaultProducts.map((product) => product.id));

const numberFields = [
  "price",
  "productCost",
  "shippingCost",
  "packagingCost",
  "adFee",
  "commissionRate",
  "paymentRate",
  "taxes",
  "sales30d",
];

export function normalizeProduct(product) {
  return {
    ...product,
    id: product.id || crypto.randomUUID(),
    isExample: product.isExample ?? exampleIds.has(product.id),
    code: product.code || `#MANUAL${Date.now()}`,
    emoji: product.emoji || "📦",
    statusMl: product.statusMl || "Manual",
    adType: product.adType || "Clássico",
    createdAt: product.createdAt || new Date().toLocaleDateString("pt-BR"),
    mlCategory: product.mlCategory || product.category || "Categoria manual",
    ...Object.fromEntries(
      numberFields.map((field) => [field, Number(product[field]) || 0])
    ),
  };
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value) || 0);
}

export function formatPercent(value) {
  return `${(Number(value) || 0).toFixed(1).replace(".", ",")}%`;
}

export function calculateProduct(product, overridePrice = product.price) {
  const price = Number(overridePrice) || 0;
  const variableRate =
    ((Number(product.commissionRate) || 0) + (Number(product.paymentRate) || 0)) /
    100;
  const fixedCosts =
    (Number(product.productCost) || 0) +
    (Number(product.shippingCost) || 0) +
    (Number(product.packagingCost) || 0) +
    (Number(product.adFee) || 0) +
    (Number(product.taxes) || 0);
  const commissionCost = price * ((Number(product.commissionRate) || 0) / 100);
  const paymentCost = price * ((Number(product.paymentRate) || 0) / 100);
  const totalCosts = fixedCosts + commissionCost + paymentCost;
  const profit = price - totalCosts;
  const margin = price > 0 ? (profit / price) * 100 : 0;
  const breakEven = variableRate < 1 ? fixedCosts / (1 - variableRate) : 0;
  const targetMarginPrice =
    variableRate + 0.2 < 1 ? fixedCosts / (1 - variableRate - 0.2) : 0;
  const minProfitPrice = variableRate < 1 ? (fixedCosts + 10) / (1 - variableRate) : 0;
  const status = profit < 0 ? "Prejuízo" : margin < 10 ? "Margem baixa" : "Lucrativo";

  return {
    price,
    fixedCosts,
    commissionCost,
    paymentCost,
    totalCosts,
    profit,
    margin,
    breakEven,
    targetMarginPrice,
    minProfitPrice,
    suggestedPrice: Math.max(targetMarginPrice, breakEven),
    revenue30d: price * (Number(product.sales30d) || 0),
    profit30d: profit * (Number(product.sales30d) || 0),
    status,
  };
}

export function summarizeProducts(products) {
  const calculated = products.map((product) => ({
    ...product,
    metrics: calculateProduct(product),
  }));
  const totalProducts = calculated.length;
  const profitable = calculated.filter(({ metrics }) => metrics.status === "Lucrativo");
  const lowMargin = calculated.filter(({ metrics }) => metrics.status === "Margem baixa");
  const loss = calculated.filter(({ metrics }) => metrics.status === "Prejuízo");
  const totalRevenue = calculated.reduce((sum, product) => sum + product.metrics.revenue30d, 0);
  const realProfit = calculated.reduce((sum, product) => sum + product.metrics.profit30d, 0);
  const totalSales = calculated.reduce((sum, product) => sum + product.sales30d, 0);
  const averageMargin =
    totalProducts > 0
      ? calculated.reduce((sum, product) => sum + product.metrics.margin, 0) / totalProducts
      : 0;
  const lostProfitPotential = loss.reduce(
    (sum, product) =>
      sum +
      Math.max(0, calculateProduct(product, product.metrics.suggestedPrice).profit - product.metrics.profit) *
        product.sales30d,
    0
  );

  return {
    calculated,
    totalProducts,
    profitable,
    lowMargin,
    loss,
    totalRevenue,
    realProfit,
    totalSales,
    averageMargin,
    lostProfitPotential,
  };
}

export function buildSimulationRows(product) {
  const current = Number(product.price) || 0;
  const start = Math.max(1, current - 25);
  const prices = Array.from({ length: 6 }, (_, index) => start + index * 5);

  return prices.map((price) => ({
    price,
    ...calculateProduct(product, price),
  }));
}

export function createBlankProduct() {
  return normalizeProduct({
    name: "",
    category: "Manual",
    mlCategory: "Manual",
    price: 0,
    productCost: 0,
    shippingCost: 0,
    packagingCost: 0,
    adFee: 0,
    commissionRate: 16,
    paymentRate: 3.49,
    taxes: 0,
    sales30d: 0,
  });
}

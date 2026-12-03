import { normalizeListing } from "./listing";
import { normalizeSuppliers } from "./supplierModel";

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
  "taxRate",
  "returnRate",
  "sales30d",
];

// Valores permitidos nos campos de escolha. Qualquer outro vira o primeiro.
export const PRODUCT_MODES = ["revenda", "afiliado"];
export const PRODUCT_STAGES = ["ativo", "candidato"];
export const TAX_MODES = ["fixo", "percentual"];

function pick(value, allowed) {
  return allowed.includes(value) ? value : allowed[0];
}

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
    // Campos da versão 2. Produtos antigos recebem o padrão, que mantém
    // o cálculo idêntico ao de antes (imposto fixo, sem devolução).
    mode: pick(product.mode, PRODUCT_MODES),
    stage: pick(product.stage, PRODUCT_STAGES),
    taxMode: pick(product.taxMode, TAX_MODES),
    suppliers: normalizeSuppliers(product.suppliers),
    listingDraft: normalizeListing(product.listingDraft),
    ...Object.fromEntries(
      numberFields.map((field) => [field, Number(product[field]) || 0])
    ),
  };
}

// null/undefined significa "não dá para calcular" (ex.: taxas >= 100%) e vira "—",
// para não aparecer um R$ 0,00 enganoso.
export function formatCurrency(value) {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value) || 0);
}

export function formatPercent(value) {
  return `${(Number(value) || 0).toFixed(1).replace(".", ",")}%`;
}

// Valores padrão das recomendações. Margem em %, lucro em R$.
export const DEFAULT_TARGET_MARGIN = 20;
export const DEFAULT_MIN_PROFIT = 10;
export const LOW_MARGIN_THRESHOLD = 10;

// Converte qualquer entrada (texto do input, vazio, undefined) em número.
function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

// Arredonda PARA CIMA em centavos. O toFixed(6) evita que um erro de ponto
// flutuante (ex.: 1233.9999999998) vire um centavo a mais.
export function roundUpToCents(value) {
  return Math.ceil(Number((value * 100).toFixed(6))) / 100;
}

function isPercentTax(product) {
  return product.taxMode === "percentual";
}

// Imposto em R$ por venda, quando ele é um valor fixo.
function getFixedTax(product) {
  return isPercentTax(product) ? 0 : toNumber(product.taxes);
}

// Imposto em %, quando ele incide sobre o preço.
function getTaxRate(product) {
  return isPercentTax(product) ? toNumber(product.taxRate) : 0;
}

// Custos que não dependem do preço: produto + frete + embalagem + taxa fixa
// + imposto (quando é valor fixo).
export function getFixedCosts(product) {
  return (
    toNumber(product.productCost) +
    toNumber(product.shippingCost) +
    toNumber(product.packagingCost) +
    toNumber(product.adFee) +
    getFixedTax(product)
  );
}

// Soma das porcentagens cobradas sobre o preço, em decimal:
// comissão + pagamento + imposto (quando é %) + reserva para devoluções.
// Ex.: 16% + 3,49% = 0.1949.
export function getVariableRate(product) {
  return (
    (toNumber(product.commissionRate) +
      toNumber(product.paymentRate) +
      getTaxRate(product) +
      toNumber(product.returnRate)) /
    100
  );
}

// Em ponto flutuante, 1 - 0.85 - 0.15 dá 0.0000000000000000277 e não 0.
// Qualquer divisor menor que isso é tratado como zero (preço impossível).
const EPSILON = 1e-9;

// Menor preço que entrega a margem pedida.
// preço = custos fixos / (1 - taxas - margem)
// Retorna null quando é impossível (taxas + margem >= 100%).
export function priceForMargin(product, marginPercent = DEFAULT_TARGET_MARGIN) {
  const divisor = 1 - getVariableRate(product) - toNumber(marginPercent) / 100;
  if (divisor <= EPSILON) return null;
  return roundUpToCents(getFixedCosts(product) / divisor);
}

// Menor preço que deixa pelo menos `profit` reais por venda.
export function priceForProfit(product, profit = DEFAULT_MIN_PROFIT) {
  const divisor = 1 - getVariableRate(product);
  if (divisor <= EPSILON) return null;
  return roundUpToCents((getFixedCosts(product) + toNumber(profit)) / divisor);
}

// O limite de "Margem baixa" vem das Premissas (padrão 10%).
export function getStatus(profit, margin, lowMarginThreshold = LOW_MARGIN_THRESHOLD) {
  if (profit < 0) return "Prejuízo";
  if (margin < toNumber(lowMarginThreshold)) return "Margem baixa";
  return "Lucrativo";
}

export function calculateProduct(
  product,
  overridePrice = product.price,
  {
    targetMargin = DEFAULT_TARGET_MARGIN,
    minProfit = DEFAULT_MIN_PROFIT,
    lowMarginThreshold = LOW_MARGIN_THRESHOLD,
  } = {}
) {
  const price = toNumber(overridePrice);
  const fixedCosts = getFixedCosts(product);
  const commissionCost = price * (toNumber(product.commissionRate) / 100);
  const paymentCost = price * (toNumber(product.paymentRate) / 100);
  const taxCost = getFixedTax(product) + price * (getTaxRate(product) / 100);
  const returnCost = price * (toNumber(product.returnRate) / 100);
  const totalCosts = fixedCosts + price * getVariableRate(product);
  const profit = price - totalCosts;
  const margin = price > 0 ? (profit / price) * 100 : 0;
  const breakEven = priceForMargin(product, 0);
  const targetMarginPrice = priceForMargin(product, targetMargin);
  const minProfitPrice = priceForProfit(product, minProfit);
  const status = getStatus(profit, margin, lowMarginThreshold);

  return {
    price,
    fixedCosts,
    commissionCost,
    paymentCost,
    taxCost,
    returnCost,
    totalCosts,
    profit,
    margin,
    breakEven,
    targetMargin: toNumber(targetMargin),
    targetMarginPrice,
    minProfitPrice,
    suggestedPrice: targetMarginPrice,
    revenue30d: price * (Number(product.sales30d) || 0),
    profit30d: profit * (Number(product.sales30d) || 0),
    status,
  };
}

// Resumo para o Dashboard. `options` vem das Premissas (calcOptions).
// monthlyFixedCosts: custos fixos do mês (ferramentas, contador...). Eles NÃO
// entram no lucro de cada produto; só aqui, no resultado do mês.
export function summarizeProducts(products, options = {}) {
  const calculated = products.map((product) => ({
    ...product,
    metrics: calculateProduct(product, product.price, options),
  }));
  const totalProducts = calculated.length;
  const profitable = calculated.filter(({ metrics }) => metrics.status === "Lucrativo");
  const lowMargin = calculated.filter(({ metrics }) => metrics.status === "Margem baixa");
  const loss = calculated.filter(({ metrics }) => metrics.status === "Prejuízo");
  const totalRevenue = calculated.reduce((sum, product) => sum + product.metrics.revenue30d, 0);
  const realProfit = calculated.reduce((sum, product) => sum + product.metrics.profit30d, 0);
  const totalSales = calculated.reduce((sum, product) => sum + toNumber(product.sales30d), 0);
  // Margem ponderada pelo faturamento: um produto que vende muito pesa mais
  // que um que quase não vende. (A média simples enganava.)
  const averageMargin = totalRevenue > 0 ? (realProfit / totalRevenue) * 100 : 0;
  const lostProfitPotential = loss.reduce(
    (sum, product) =>
      sum +
      (product.metrics.suggestedPrice === null
        ? 0
        : Math.max(
            0,
            calculateProduct(product, product.metrics.suggestedPrice, options).profit -
              product.metrics.profit
          )) *
        toNumber(product.sales30d),
    0
  );

  const monthlyFixedCosts = toNumber(options.monthlyFixedCosts);
  const monthResult = realProfit - monthlyFixedCosts;
  const profitPerSale = totalSales > 0 ? realProfit / totalSales : null;
  // Quantas vendas (no lucro médio atual) pagam os custos fixos do mês.
  const salesToCoverFixedCosts =
    profitPerSale !== null && profitPerSale > 0
      ? Math.ceil(monthlyFixedCosts / profitPerSale)
      : null;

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
    monthlyFixedCosts,
    monthResult,
    profitPerSale,
    salesToCoverFixedCosts,
  };
}

// Monta a tabela do simulador. A faixa vai de um pouco abaixo do menor ponto
// (equilíbrio ou preço atual) até um pouco acima do maior (alvo ou preço atual),
// e sempre inclui os preços exatos de equilíbrio, alvo e o atual.
// Antes a faixa era só (atual - 25) até o atual: produto com prejuízo nunca
// recebia sugestão de aumento.
export function buildSimulationRows(
  product,
  { targetMargin = DEFAULT_TARGET_MARGIN, lowMarginThreshold = LOW_MARGIN_THRESHOLD, steps = 5 } = {}
) {
  const current = toNumber(product.price);
  const breakEven = priceForMargin(product, 0);
  const target = priceForMargin(product, targetMargin);
  const keyPrices = [current, breakEven, target].filter((price) => price !== null && price > 0);

  if (keyPrices.length === 0) return [];

  const low = Math.min(...keyPrices) * 0.9;
  const high = Math.max(...keyPrices) * 1.1;
  const stepSize = (high - low) / steps;
  // Pontos da faixa colados num preço-chave (ex.: R$ 60,12 ao lado do alvo
  // R$ 60,16) só confundem, então são descartados.
  const rangePrices = Array.from({ length: steps + 1 }, (_, index) =>
    Math.round((low + index * stepSize) * 100) / 100
  ).filter((price) => keyPrices.every((key) => Math.abs(price - key) > stepSize * 0.3));

  const uniquePrices = [...new Set([...rangePrices, ...keyPrices])].sort((a, b) => a - b);

  return uniquePrices.map((price) => ({
    ...calculateProduct(product, price, { targetMargin, lowMarginThreshold }),
    isCurrent: price === current,
    isBreakEven: price === breakEven,
    isTarget: price === target,
  }));
}

// Produto novo usa as taxas padrão das Premissas (ou 16% / 3,49% se não houver).
export function createBlankProduct(settings) {
  return normalizeProduct({
    name: "",
    category: "Manual",
    mlCategory: "Manual",
    stage: "candidato",
    price: 0,
    productCost: 0,
    shippingCost: 0,
    packagingCost: 0,
    adFee: 0,
    commissionRate: settings?.commissionRate.value ?? 16,
    paymentRate: settings?.paymentRate.value ?? 3.49,
    taxes: 0,
    taxRate: 0,
    returnRate: 0,
    sales30d: 0,
  });
}

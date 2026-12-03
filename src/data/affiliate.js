import { getStatus, LOW_MARGIN_THRESHOLD } from "./products";

// Oportunidade de afiliado: você divulga o produto de outra pessoa e ganha
// comissão por venda. Não há estoque, mas há custo para gerar cliques.
//
// Nenhuma taxa vem pronta: comissão, cliques e conversão são digitados
// pelo usuário. Cliques e conversão são ESTIMATIVAS dele.

export const TRAFFIC_TYPES = ["pago", "organico"];

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function normalizeAffiliate(item = {}) {
  return {
    id: item.id || crypto.randomUUID(),
    name: typeof item.name === "string" ? item.name : "",
    program: typeof item.program === "string" ? item.program : "",
    productId: typeof item.productId === "string" && item.productId ? item.productId : null,
    price: toNumber(item.price),
    commissionRate: toNumber(item.commissionRate),
    commissionSource: typeof item.commissionSource === "string" ? item.commissionSource : "",
    commissionCheckedAt: typeof item.commissionCheckedAt === "string" ? item.commissionCheckedAt : "",
    clicks: toNumber(item.clicks),
    conversionRate: toNumber(item.conversionRate),
    trafficType: TRAFFIC_TYPES.includes(item.trafficType) ? item.trafficType : "pago",
    cpc: toNumber(item.cpc),
    otherCosts: toNumber(item.otherCosts),
    createdAt: item.createdAt || new Date().toISOString().slice(0, 10),
  };
}

export function isCommissionVerified(item) {
  return Boolean(String(item.commissionSource || "").trim() && item.commissionCheckedAt);
}

// Tudo por mês.
// comissão por venda = preço × comissão
// vendas             = cliques × conversão
// receita            = vendas × comissão por venda
// custo de tráfego   = cliques × CPC (zero se o tráfego for orgânico)
// lucro              = receita − tráfego − outros custos
// EPC (ganho/clique) = comissão por venda × conversão
// CPC máximo         = EPC − outros custos ÷ cliques  (acima disso, prejuízo)
export function calculateAffiliate(item, { lowMarginThreshold = LOW_MARGIN_THRESHOLD } = {}) {
  const price = toNumber(item.price);
  const clicks = toNumber(item.clicks);
  const conversion = toNumber(item.conversionRate) / 100;
  const isPaid = item.trafficType !== "organico";

  const commissionPerSale = price * (toNumber(item.commissionRate) / 100);
  const sales = clicks * conversion;
  const revenue = sales * commissionPerSale;
  const trafficCost = isPaid ? clicks * toNumber(item.cpc) : 0;
  const otherCosts = toNumber(item.otherCosts);
  const profit = revenue - trafficCost - otherCosts;
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
  const epc = commissionPerSale * conversion;
  const maxCpc = clicks > 0 ? epc - otherCosts / clicks : null;
  const roi = trafficCost > 0 ? (profit / trafficCost) * 100 : null;

  return {
    commissionPerSale,
    sales,
    revenue,
    trafficCost,
    otherCosts,
    profit,
    margin,
    epc,
    maxCpc,
    roi,
    status: getStatus(profit, margin, lowMarginThreshold),
  };
}

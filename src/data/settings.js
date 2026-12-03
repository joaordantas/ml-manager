// Premissas: valores padrão usados em produtos novos e nas recomendações.
// As taxas NÃO são oficiais: o usuário precisa conferir e anotar fonte e data.
export const DEFAULT_SETTINGS = {
  commissionRate: { value: 16, source: "", checkedAt: "" },
  paymentRate: { value: 3.49, source: "", checkedAt: "" },
  targetMargin: 20,
  minProfit: 10,
};

function toNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function normalizeRate(rate, fallback) {
  const source = rate && typeof rate === "object" ? rate : {};
  return {
    value: toNumber(source.value, fallback.value),
    source: typeof source.source === "string" ? source.source : "",
    checkedAt: typeof source.checkedAt === "string" ? source.checkedAt : "",
  };
}

// Garante o formato completo mesmo com dados antigos, parciais ou corrompidos.
export function normalizeSettings(settings = {}) {
  const safe = settings && typeof settings === "object" ? settings : {};
  return {
    commissionRate: normalizeRate(safe.commissionRate, DEFAULT_SETTINGS.commissionRate),
    paymentRate: normalizeRate(safe.paymentRate, DEFAULT_SETTINGS.paymentRate),
    targetMargin: toNumber(safe.targetMargin, DEFAULT_SETTINGS.targetMargin),
    minProfit: toNumber(safe.minProfit, DEFAULT_SETTINGS.minProfit),
  };
}

// Uma taxa só conta como conferida se tiver fonte e data.
export function isRateVerified(rate) {
  return Boolean(rate.source.trim() && rate.checkedAt);
}

import { normalizeAffiliate } from "./affiliate";
import { defaultProducts, normalizeProduct } from "./products";
import { normalizeSettings } from "./settings";

// A chave dos produtos NÃO muda, mesmo se o app for renomeado:
// é ela que guarda os dados que o usuário já tem.
export const PRODUCTS_KEY = "ml-manager-products";
export const SETTINGS_KEY = "ml-manager-settings";
export const AFFILIATES_KEY = "ml-manager-affiliates";
export const SCHEMA_KEY = "ml-manager-schema-version";
export const BACKUP_KEY_PREFIX = "ml-manager-products-backup-v";

// Versão 1: formato original (sem versão salva).
// Versão 2: produtos ganham mode, stage, taxMode, taxRate e returnRate;
//           premissas passam a ter chave própria.
export const SCHEMA_VERSION = 2;

// `storage` é um parâmetro (normalmente window.localStorage) para que os testes
// possam passar um objeto falso. Isso se chama injeção de dependência.

export function loadProducts(storage) {
  const raw = storage.getItem(PRODUCTS_KEY);
  if (!raw) return defaultProducts.map(normalizeProduct);

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("formato inválido");
    return parsed.map(normalizeProduct);
  } catch {
    // Dados corrompidos: guarda uma cópia antes de qualquer coisa sobrescrever.
    storage.setItem(`${PRODUCTS_KEY}-corrupted-${Date.now()}`, raw);
    return defaultProducts.map(normalizeProduct);
  }
}

export function saveProducts(storage, products) {
  storage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function loadAffiliates(storage) {
  const raw = storage.getItem(AFFILIATES_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeAffiliate) : [];
  } catch {
    storage.setItem(`${AFFILIATES_KEY}-corrupted-${Date.now()}`, raw);
    return [];
  }
}

export function saveAffiliates(storage, affiliates) {
  storage.setItem(AFFILIATES_KEY, JSON.stringify(affiliates));
}

export function loadSettings(storage) {
  const raw = storage.getItem(SETTINGS_KEY);
  if (!raw) return normalizeSettings();

  try {
    return normalizeSettings(JSON.parse(raw));
  } catch {
    return normalizeSettings();
  }
}

export function saveSettings(storage, settings) {
  storage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function getSchemaVersion(storage) {
  return Number(storage.getItem(SCHEMA_KEY)) || 1;
}

// Roda uma vez na abertura do app. A migração em si é feita pelo
// normalizeProduct (só ACRESCENTA campos com valor padrão), mas antes de
// marcar a nova versão guardamos uma cópia intacta dos dados antigos.
export function migrateStorage(storage) {
  const version = getSchemaVersion(storage);
  if (version >= SCHEMA_VERSION) return { migrated: false, from: version };

  const raw = storage.getItem(PRODUCTS_KEY);
  const backupKey = `${BACKUP_KEY_PREFIX}${version}`;
  if (raw && !storage.getItem(backupKey)) {
    storage.setItem(backupKey, raw);
  }

  storage.setItem(SCHEMA_KEY, String(SCHEMA_VERSION));
  return { migrated: true, from: version, backupKey: raw ? backupKey : null };
}

// ---------- Backup em arquivo JSON ----------

export function buildBackup(products, settings, now = new Date(), affiliates = []) {
  return {
    app: "ml-manager",
    schemaVersion: SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    products,
    settings,
    affiliates,
  };
}

// Lê o texto de um arquivo de backup. Lança erro com mensagem amigável
// se o arquivo não for um backup válido. Aceita também um array puro de
// produtos (o formato antigo do localStorage).
export function parseBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("O arquivo não é um JSON válido.");
  }

  const products = Array.isArray(data) ? data : data?.products;
  if (!Array.isArray(products)) {
    throw new Error("O arquivo não tem uma lista de produtos.");
  }

  const invalid = products.filter(
    (product) => !product || typeof product !== "object" || !String(product.name || "").trim()
  );
  if (invalid.length > 0) {
    throw new Error(`${invalid.length} produto(s) sem nome. Nada foi importado.`);
  }

  return {
    products: products.map(normalizeProduct),
    settings: Array.isArray(data) ? null : data.settings ? normalizeSettings(data.settings) : null,
    // Backups antigos não têm afiliados: null = "não mexer nos atuais".
    affiliates:
      !Array.isArray(data) && Array.isArray(data.affiliates)
        ? data.affiliates.map(normalizeAffiliate)
        : null,
  };
}

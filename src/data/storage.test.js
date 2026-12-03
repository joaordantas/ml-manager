import { describe, expect, it } from "vitest";
import { calculateProduct, defaultProducts, normalizeProduct, priceForMargin } from "./products";
import { DEFAULT_SETTINGS, isRateVerified, normalizeSettings } from "./settings";
import {
  BACKUP_KEY_PREFIX,
  buildBackup,
  loadProducts,
  loadSettings,
  migrateStorage,
  parseBackup,
  PRODUCTS_KEY,
  SCHEMA_KEY,
  SCHEMA_VERSION,
} from "./storage";

// Um "localStorage" falso, guardado num Map, para os testes.
function fakeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    keys: () => [...map.keys()],
  };
}

// Produto exatamente como era salvo antes da versão 2.
const oldSavedProduct = {
  id: "11111111-2222",
  name: "Produto antigo",
  price: 100,
  productCost: 35,
  shippingCost: 15,
  packagingCost: 0,
  adFee: 18,
  taxes: 20,
  commissionRate: 15,
  paymentRate: 0,
  sales30d: 4,
};

describe("migração para a versão 2", () => {
  it("mantém o cálculo de produtos antigos idêntico", () => {
    const migrated = normalizeProduct(oldSavedProduct);
    expect(migrated.taxMode).toBe("fixo");
    expect(migrated.returnRate).toBe(0);
    expect(calculateProduct(migrated).profit).toBeCloseTo(-3, 10);
    expect(priceForMargin(migrated, 20)).toBe(135.39);
  });

  it("guarda uma cópia intacta antes de marcar a nova versão", () => {
    const raw = JSON.stringify([oldSavedProduct]);
    const storage = fakeStorage({ [PRODUCTS_KEY]: raw });
    const result = migrateStorage(storage);
    expect(result.migrated).toBe(true);
    expect(storage.getItem(`${BACKUP_KEY_PREFIX}1`)).toBe(raw);
    expect(storage.getItem(SCHEMA_KEY)).toBe(String(SCHEMA_VERSION));
  });

  it("roda uma vez só", () => {
    const storage = fakeStorage({ [PRODUCTS_KEY]: "[]" });
    migrateStorage(storage);
    expect(migrateStorage(storage).migrated).toBe(false);
  });

  it("primeira visita (sem dados) não cria backup", () => {
    const storage = fakeStorage();
    expect(migrateStorage(storage).backupKey).toBeNull();
    expect(storage.keys()).toEqual([SCHEMA_KEY]);
  });
});

describe("loadProducts", () => {
  it("sem dados, usa os exemplos", () => {
    expect(loadProducts(fakeStorage())).toHaveLength(defaultProducts.length);
  });

  it("carrega produtos salvos e acrescenta os campos novos", () => {
    const storage = fakeStorage({ [PRODUCTS_KEY]: JSON.stringify([oldSavedProduct]) });
    const [product] = loadProducts(storage);
    expect(product.name).toBe("Produto antigo");
    expect(product.mode).toBe("revenda");
  });

  it("JSON corrompido: guarda cópia e não perde o texto original", () => {
    const storage = fakeStorage({ [PRODUCTS_KEY]: "{quebrado" });
    loadProducts(storage);
    const copyKey = storage.keys().find((key) => key.includes("corrupted"));
    expect(storage.getItem(copyKey)).toBe("{quebrado");
  });
});

describe("premissas", () => {
  it("dados parciais recebem os padrões", () => {
    const settings = normalizeSettings({ targetMargin: 25 });
    expect(settings.targetMargin).toBe(25);
    expect(settings.commissionRate.value).toBe(DEFAULT_SETTINGS.commissionRate.value);
  });

  it("taxa só é conferida com fonte e data", () => {
    expect(isRateVerified({ value: 16, source: "", checkedAt: "" })).toBe(false);
    expect(isRateVerified({ value: 16, source: "site ML", checkedAt: "2026-12-02" })).toBe(true);
  });

  it("loadSettings ignora JSON quebrado", () => {
    const storage = fakeStorage({ "ml-manager-settings": "nope" });
    expect(loadSettings(storage)).toEqual(normalizeSettings());
  });
});

describe("imposto percentual e devoluções", () => {
  const base = { ...oldSavedProduct, taxes: 0, commissionRate: 15 };

  it("imposto percentual incide sobre o preço", () => {
    const result = calculateProduct({ ...base, taxMode: "percentual", taxRate: 10 });
    expect(result.taxCost).toBeCloseTo(10, 10);
    // 100 - 35 - 15 - 18 - 15 (comissão) - 10 (imposto) = 7
    expect(result.profit).toBeCloseTo(7, 10);
  });

  it("reserva de devolução entra como % do preço", () => {
    const result = calculateProduct({ ...base, returnRate: 5 });
    expect(result.returnCost).toBeCloseTo(5, 10);
    expect(result.profit).toBeCloseTo(12, 10);
  });

  it("no modo percentual, o valor fixo de imposto é ignorado", () => {
    const result = calculateProduct({ ...base, taxes: 50, taxMode: "percentual", taxRate: 0 });
    expect(result.taxCost).toBe(0);
  });
});

describe("backup", () => {
  it("ida e volta preserva produtos e premissas", () => {
    const products = defaultProducts.map(normalizeProduct);
    const settings = normalizeSettings({ targetMargin: 30 });
    const text = JSON.stringify(buildBackup(products, settings));
    const restored = parseBackup(text);
    expect(restored.products).toEqual(products);
    expect(restored.settings.targetMargin).toBe(30);
  });

  it("aceita o formato antigo (lista pura)", () => {
    const restored = parseBackup(JSON.stringify([oldSavedProduct]));
    expect(restored.products).toHaveLength(1);
    expect(restored.settings).toBeNull();
  });

  it("recusa arquivos inválidos com mensagem clara", () => {
    expect(() => parseBackup("não é json")).toThrow("JSON válido");
    expect(() => parseBackup('{"a":1}')).toThrow("lista de produtos");
    expect(() => parseBackup('[{"price":1}]')).toThrow("sem nome");
  });
});

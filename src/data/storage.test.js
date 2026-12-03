import { describe, expect, it } from "vitest";
import {
  calculateProduct,
  defaultProducts,
  normalizeProduct,
  priceForMargin,
  summarizeProducts,
} from "./products";
import { calcOptions, DEFAULT_SETTINGS, isRateVerified, normalizeSettings } from "./settings";
import {
  BACKUP_KEY_PREFIX,
  buildBackup,
  loadAffiliates,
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

describe("premissas da Fase 5", () => {
  it("limite de margem baixa configurável, padrão 10%", () => {
    expect(normalizeSettings().lowMarginThreshold).toBe(10);
    const product = { ...oldSavedProduct, taxes: 0, price: 100 }; // lucro 17, margem 17%
    expect(calculateProduct(product).status).toBe("Lucrativo");
    expect(calculateProduct(product, 100, { lowMarginThreshold: 20 }).status).toBe("Margem baixa");
  });

  it("custos fixos: soma e ignora itens inválidos", () => {
    const settings = normalizeSettings({
      fixedCosts: [{ name: "Contador", value: "150" }, null, { name: "App", value: 50 }],
    });
    expect(settings.fixedCosts).toHaveLength(2);
    expect(calcOptions(settings).monthlyFixedCosts).toBe(200);
  });
});

describe("summarizeProducts com custos fixos", () => {
  // lucro 10/venda, 30 vendas => 300 no mês
  const product = { id: "p", name: "P", price: 50, productCost: 40, sales30d: 30 };

  it("calcula resultado do mês e vendas para cobrir os custos", () => {
    const summary = summarizeProducts([product], { monthlyFixedCosts: 450 });
    expect(summary.realProfit).toBeCloseTo(300, 10);
    expect(summary.monthResult).toBeCloseTo(-150, 10);
    expect(summary.salesToCoverFixedCosts).toBe(45);
  });

  it("margem média é ponderada pelo faturamento", () => {
    const big = { ...product, sales30d: 90 }; // margem 20%
    const small = { id: "s", name: "S", price: 10, productCost: 12, sales30d: 1 }; // -20%
    const summary = summarizeProducts([big, small]);
    // (900 - 2) / (4500 + 10)
    expect(summary.averageMargin).toBeCloseTo((898 / 4510) * 100, 8);
  });

  it("sem lucro por venda, não inventa quantidade de vendas", () => {
    const loss = { ...product, productCost: 60 };
    expect(summarizeProducts([loss], { monthlyFixedCosts: 100 }).salesToCoverFixedCosts).toBeNull();
  });
});

describe("afiliados no armazenamento e no backup", () => {
  it("carrega lista vazia quando não há nada", () => {
    expect(loadAffiliates(fakeStorage())).toEqual([]);
  });

  it("backup leva e traz os afiliados", () => {
    const affiliates = [{ id: "a1", name: "Garrafa", price: 100, commissionRate: 10 }];
    const text = JSON.stringify(buildBackup([oldSavedProduct], normalizeSettings(), new Date(), affiliates));
    const restored = parseBackup(text);
    expect(restored.affiliates[0].name).toBe("Garrafa");
    expect(restored.affiliates[0].trafficType).toBe("pago");
  });

  it("backup antigo sem afiliados devolve null (não apaga os atuais)", () => {
    expect(parseBackup(JSON.stringify({ products: [oldSavedProduct] })).affiliates).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import { csvTemplate, csvToProducts, parseCsvRows, parseNumberBR, productsToCsv } from "./csv";
import { calculateProduct, defaultProducts, normalizeProduct } from "./products";

describe("parseNumberBR", () => {
  it("entende os formatos comuns", () => {
    expect(parseNumberBR("1.234,56")).toBe(1234.56);
    expect(parseNumberBR("1234,56")).toBe(1234.56);
    expect(parseNumberBR("1234.56")).toBe(1234.56);
    expect(parseNumberBR("R$ 10")).toBe(10);
    expect(parseNumberBR("16%")).toBe(16);
  });

  it("recusa texto e vazio", () => {
    expect(parseNumberBR("abc")).toBeNull();
    expect(parseNumberBR("")).toBeNull();
    expect(parseNumberBR("1,2,3")).toBeNull();
  });
});

describe("parseCsvRows", () => {
  it("respeita aspas, aspas duplas e CRLF", () => {
    const rows = parseCsvRows('a;b\r\n"x;y";"diz ""oi"""\r\n');
    expect(rows).toEqual([["a", "b"], ["x;y", 'diz "oi"']]);
  });

  it("detecta vírgula como separador", () => {
    expect(parseCsvRows("nome,preco\nA,10")).toEqual([["nome", "preco"], ["A", "10"]]);
  });
});

describe("csvToProducts", () => {
  const header = "nome;preco;custo_produto;frete;comissao_pct";

  it("ignora linhas inválidas e informa a linha e o motivo", () => {
    const text = [header, "Bom;100;35;15;15", ";50;10;0;0", "Ruim;abc;10;0;0", "Neg;10;-5;0;0"].join("\n");
    const { products, errors } = csvToProducts(text);
    expect(products).toHaveLength(1);
    expect(errors.map((error) => error.line)).toEqual([3, 4, 5]);
    expect(errors[1].message).toContain('"preco" não é número');
  });

  it("colunas opcionais vazias usam os padrões das Premissas", () => {
    const { products } = csvToProducts("nome;preco;custo_produto\nA;100;35", {
      commissionRate: 16,
      paymentRate: 3.49,
    });
    expect(products[0].commissionRate).toBe(16);
    expect(products[0].paymentRate).toBe(3.49);
    expect(products[0].stage).toBe("candidato");
  });

  it("caso de referência importado dá o mesmo lucro", () => {
    const text = "nome;preco;custo_produto;frete;taxa_fixa;imposto_valor;comissao_pct;pagamento_pct\nRef;100;35;15;18;20;15;0";
    const [product] = csvToProducts(text).products;
    expect(calculateProduct(product).profit).toBeCloseTo(-3, 10);
  });

  it("acusa colunas obrigatórias ausentes", () => {
    const { errors } = csvToProducts("nome;preco\nA;10");
    expect(errors[0].message).toContain("custo_produto");
  });

  it("aceita cabeçalho com maiúsculas e acentos", () => {
    const { products } = csvToProducts("Nome;Preço;Custo_Produto\nA;10;5");
    expect(products).toHaveLength(1);
  });
});

describe("exportação", () => {
  it("ida e volta preserva os números", () => {
    const original = defaultProducts.map(normalizeProduct);
    const { products, errors } = csvToProducts(productsToCsv(original));
    expect(errors).toEqual([]);
    expect(products.map((product) => product.price)).toEqual(original.map((product) => product.price));
    expect(products.map((product) => calculateProduct(product).profit)).toEqual(
      original.map((product) => calculateProduct(product).profit)
    );
  });

  it("nome com ponto e vírgula sobrevive", () => {
    const product = normalizeProduct({ name: "Kit; 3 peças", price: 10 });
    expect(csvToProducts(productsToCsv([product])).products[0].name).toBe("Kit; 3 peças");
  });

  it("o modelo é importável", () => {
    expect(csvToProducts(csvTemplate()).products).toHaveLength(1);
  });
});

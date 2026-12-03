import { describe, expect, it } from "vitest";
import { pathFor } from "./routes";

describe("pathFor", () => {
  it("gera a URL de cada página", () => {
    expect(pathFor("dashboard")).toBe("/");
    expect(pathFor("products")).toBe("/produtos");
    expect(pathFor("newProduct")).toBe("/produtos/novo");
    expect(pathFor("settings")).toBe("/premissas");
    expect(pathFor("product-details", "kit-festa")).toBe("/produtos/kit-festa");
  });

  it("simulador agora abre a Análise do produto", () => {
    expect(pathFor("simulator", "kit-festa")).toBe("/produtos/kit-festa");
  });

  it("página desconhecida vai para o início", () => {
    expect(pathFor("nao-existe")).toBe("/");
  });

  it("escapa ids com caracteres especiais", () => {
    expect(pathFor("product-details", "a/b")).toBe("/produtos/a%2Fb");
  });
});

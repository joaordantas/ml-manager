import { normalizeProduct } from "./products";

// Colunas do CSV, na ordem do arquivo exportado e do modelo.
// `key` é o campo do produto; `header` é o nome da coluna no arquivo.
export const CSV_COLUMNS = [
  { key: "name", header: "nome", type: "text", required: true },
  { key: "category", header: "categoria", type: "text" },
  { key: "stage", header: "etapa", type: "choice", choices: ["candidato", "ativo"] },
  { key: "price", header: "preco", type: "number", required: true },
  { key: "productCost", header: "custo_produto", type: "number", required: true },
  { key: "shippingCost", header: "frete", type: "number" },
  { key: "packagingCost", header: "embalagem", type: "number" },
  { key: "adFee", header: "taxa_fixa", type: "number" },
  { key: "commissionRate", header: "comissao_pct", type: "number" },
  { key: "paymentRate", header: "pagamento_pct", type: "number" },
  { key: "taxMode", header: "imposto_tipo", type: "choice", choices: ["fixo", "percentual"] },
  { key: "taxes", header: "imposto_valor", type: "number" },
  { key: "taxRate", header: "imposto_pct", type: "number" },
  { key: "returnRate", header: "devolucao_pct", type: "number" },
  { key: "sales30d", header: "vendas_30d", type: "number" },
];

// Ponto e vírgula + vírgula decimal: é o que o Excel em português abre direto.
const DELIMITER = ";";

function formatNumberBR(value) {
  const number = Number(value) || 0;
  return String(number).replace(".", ",");
}

function escapeCell(value) {
  const text = String(value ?? "");
  if (/[;"\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function productsToCsv(products) {
  const header = CSV_COLUMNS.map((column) => column.header).join(DELIMITER);
  const lines = products.map((product) =>
    CSV_COLUMNS.map((column) =>
      escapeCell(column.type === "number" ? formatNumberBR(product[column.key]) : product[column.key])
    ).join(DELIMITER)
  );
  // \uFEFF (BOM) faz o Excel reconhecer os acentos (UTF-8).
  return `\uFEFF${[header, ...lines].join("\r\n")}\r\n`;
}

// Modelo vazio, com uma linha de exemplo marcada como exemplo.
export function csvTemplate() {
  const header = CSV_COLUMNS.map((column) => column.header).join(DELIMITER);
  const example = [
    "Exemplo - apague esta linha", "Casa", "candidato", "89,90", "39", "12", "2,5", "3",
    "16", "3,49", "fixo", "0", "0", "0", "0",
  ].join(DELIMITER);
  return `\uFEFF${header}\r\n${example}\r\n`;
}

// Separa o texto em linhas e células, respeitando aspas ("a;b" é uma célula só).
export function parseCsvRows(text) {
  const clean = text.replace(/^\uFEFF/, "");
  const firstLine = clean.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = firstLine.includes(";") ? ";" : ",";
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < clean.length; index += 1) {
    const char = clean[index];

    if (inQuotes) {
      if (char === '"' && clean[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === delimiter) {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && clean[index + 1] === "\n") index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

// Aceita "1.234,56", "1234,56", "1234.56", "R$ 10" e "16%".
// Retorna null se não for um número válido.
export function parseNumberBR(raw) {
  let text = String(raw ?? "").replace(/R\$|%|\s/g, "");
  if (text === "") return null;
  if (text.includes(",") && text.includes(".")) {
    text = text.replace(/\./g, "").replace(",", ".");
  } else if (text.includes(",")) {
    text = text.replace(",", ".");
  }
  if (!/^-?\d+(\.\d+)?$/.test(text)) return null;
  return Number(text);
}

function normalizeHeader(text) {
  return String(text)
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, "_");
}

// Converte o CSV em produtos. Linhas inválidas são ignoradas e reportadas,
// como no protótipo em Python. `defaults` traz comissão e pagamento padrão.
export function csvToProducts(text, defaults = {}) {
  const rows = parseCsvRows(text).filter((row) => row.some((cell) => cell.trim() !== ""));
  if (rows.length === 0) {
    return { products: [], errors: [{ line: 1, message: "Arquivo vazio." }] };
  }

  const headers = rows[0].map(normalizeHeader);
  const columnIndex = Object.fromEntries(CSV_COLUMNS.map((column) => [column.key, headers.indexOf(column.header)]));
  const missing = CSV_COLUMNS.filter((column) => column.required && columnIndex[column.key] === -1);
  if (missing.length > 0) {
    return {
      products: [],
      errors: [{ line: 1, message: `Faltam colunas obrigatórias: ${missing.map((column) => column.header).join(", ")}.` }],
    };
  }

  const products = [];
  const errors = [];

  rows.slice(1).forEach((row, rowIndex) => {
    const line = rowIndex + 2; // +1 do cabeçalho, +1 porque linhas começam em 1
    const product = {};
    const problems = [];

    for (const column of CSV_COLUMNS) {
      const position = columnIndex[column.key];
      const raw = position === -1 ? "" : String(row[position] ?? "").trim();

      if (column.type === "text") {
        if (column.required && !raw) problems.push(`"${column.header}" vazio`);
        product[column.key] = raw;
      } else if (column.type === "choice") {
        const value = raw.toLowerCase();
        if (value && !column.choices.includes(value)) {
          problems.push(`"${column.header}" deve ser ${column.choices.join(" ou ")}`);
        }
        product[column.key] = value || undefined;
      } else {
        const value = parseNumberBR(raw);
        if (raw === "" && column.required) {
          problems.push(`"${column.header}" vazio`);
        } else if (raw !== "" && value === null) {
          problems.push(`"${column.header}" não é número ("${raw}")`);
        } else if (value !== null && value < 0) {
          problems.push(`"${column.header}" negativo`);
        } else if (raw === "" && column.key in defaults) {
          product[column.key] = defaults[column.key];
        } else {
          product[column.key] = value ?? 0;
        }
      }
    }

    if (problems.length > 0) {
      errors.push({ line, message: problems.join("; ") });
      return;
    }

    products.push(
      normalizeProduct({
        ...product,
        id: crypto.randomUUID(),
        isExample: false,
        category: product.category || "Importado",
        stage: product.stage || "candidato",
      })
    );
  });

  return { products, errors };
}

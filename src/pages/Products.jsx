import {
  BarChart3,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Filter,
  MoreVertical,
  Package,
  Percent,
  Plus,
  Search,
  Tag,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import {
  calculateProduct,
  createBlankProduct,
  formatCurrency,
  formatPercent,
  summarizeProducts,
} from "../data/products";
import "./MarketplacePages.css";

const statusOptions = ["Todos", "Lucrativo", "Margem baixa", "Prejuízo"];

function ProductForm({ onClose, onSave, settings }) {
  const [form, setForm] = useState(() => createBlankProduct(settings));

  function updateField(field, value) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
  }

  function submitForm(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      return;
    }

    onSave({
      ...form,
      category: form.category || "Manual",
      mlCategory: form.mlCategory || form.category || "Manual",
    });
    onClose();
  }

  return (
    <div className="modal-backdrop">
      <form className="product-modal" onSubmit={submitForm}>
        <div className="modal-header">
          <div>
            <h2>Novo Produto</h2>
            <p>Cadastre custos reais para começar a calcular lucro.</p>
          </div>
          <button type="button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-grid">
          <label>
            Nome do produto
            <input
              autoFocus
              onChange={(event) => updateField("name", event.target.value)}
              placeholder="Ex: Doce de Leite 500g"
              required
              value={form.name}
            />
          </label>
          <label>
            Categoria
            <input
              onChange={(event) => updateField("category", event.target.value)}
              placeholder="Ex: Alimentos"
              value={form.category}
            />
          </label>
          <label>
            Emoji/ícone
            <input
              onChange={(event) => updateField("emoji", event.target.value)}
              value={form.emoji}
            />
          </label>
          <label>
            Preço de venda
            <input
              min="0"
              onChange={(event) => updateField("price", event.target.value)}
              step="0.01"
              type="number"
              value={form.price}
            />
          </label>
          <label>
            Custo do produto
            <input
              min="0"
              onChange={(event) => updateField("productCost", event.target.value)}
              step="0.01"
              type="number"
              value={form.productCost}
            />
          </label>
          <label>
            Frete/Flex
            <input
              min="0"
              onChange={(event) => updateField("shippingCost", event.target.value)}
              step="0.01"
              type="number"
              value={form.shippingCost}
            />
          </label>
          <label>
            Embalagem/outros
            <input
              min="0"
              onChange={(event) => updateField("packagingCost", event.target.value)}
              step="0.01"
              type="number"
              value={form.packagingCost}
            />
          </label>
          <label>
            Taxa fixa do anúncio
            <input
              min="0"
              onChange={(event) => updateField("adFee", event.target.value)}
              step="0.01"
              type="number"
              value={form.adFee}
            />
          </label>
          <label>
            Comissão ML (%)
            <input
              min="0"
              onChange={(event) => updateField("commissionRate", event.target.value)}
              step="0.01"
              type="number"
              value={form.commissionRate}
            />
          </label>
          <label>
            Taxa pagamento (%)
            <input
              min="0"
              onChange={(event) => updateField("paymentRate", event.target.value)}
              step="0.01"
              type="number"
              value={form.paymentRate}
            />
          </label>
          <label>
            Etapa
            <select
              onChange={(event) => updateField("stage", event.target.value)}
              value={form.stage}
            >
              <option value="candidato">Candidato (ainda não vendo)</option>
              <option value="ativo">Anúncio ativo</option>
            </select>
          </label>
          <label>
            Imposto
            <select
              onChange={(event) => updateField("taxMode", event.target.value)}
              value={form.taxMode}
            >
              <option value="fixo">Valor fixo (R$)</option>
              <option value="percentual">Percentual do preço (%)</option>
            </select>
          </label>
          {form.taxMode === "percentual" ? (
            <label>
              Imposto (%)
              <input
                min="0"
                onChange={(event) => updateField("taxRate", event.target.value)}
                step="0.01"
                type="number"
                value={form.taxRate}
              />
            </label>
          ) : (
            <label>
              Imposto (R$ por venda)
              <input
                min="0"
                onChange={(event) => updateField("taxes", event.target.value)}
                step="0.01"
                type="number"
                value={form.taxes}
              />
            </label>
          )}
          <label>
            Reserva para devoluções (%)
            <input
              min="0"
              onChange={(event) => updateField("returnRate", event.target.value)}
              step="0.1"
              type="number"
              value={form.returnRate}
            />
          </label>
          <label>
            Vendas 30 dias
            <input
              min="0"
              onChange={(event) => updateField("sales30d", event.target.value)}
              step="1"
              type="number"
              value={form.sales30d}
            />
          </label>
        </div>

        <div className="modal-actions">
          <button className="ghost-action" onClick={onClose} type="button">
            Cancelar
          </button>
          <button className="primary-action" type="submit">
            Salvar Produto
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Products({ onNavigate, onSaveProduct, products, settings }) {
  const [isCreating, setIsCreating] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const summary = useMemo(() => summarizeProducts(products), [products]);

  const displayedProducts = summary.calculated.filter((product) => {
    const matchesSearch = `${product.name} ${product.code} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "Todos" || product.metrics.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const stats = [
    ["Total de Produtos", summary.totalProducts, "100% do total", "purple", Package],
    [
      "Lucrativos",
      summary.profitable.length,
      `${formatPercent((summary.profitable.length / summary.totalProducts) * 100)} do total`,
      "green",
      TrendingUp,
    ],
    [
      "Margem Baixa",
      summary.lowMargin.length,
      `${formatPercent((summary.lowMargin.length / summary.totalProducts) * 100)} do total`,
      "yellow",
      Percent,
    ],
    [
      "Com Prejuízo",
      summary.loss.length,
      `${formatPercent((summary.loss.length / summary.totalProducts) * 100)} do total`,
      "red",
      TrendingDown,
    ],
    ["Sem Vendas", products.filter((product) => product.sales30d === 0).length, "0 vendas em 30d", "slate", Tag],
  ];

  return (
    <AppShell activePage="products" onNavigate={onNavigate}>
      {isCreating && (
        <ProductForm
          onClose={() => setIsCreating(false)}
          onSave={onSaveProduct}
          settings={settings}
        />
      )}

      <section className="page-heading">
        <div>
          <h1>Produtos</h1>
          <p>Gerencie e acompanhe a rentabilidade dos seus anúncios</p>
        </div>
        <div className="page-actions">
          <button className="primary-action" onClick={() => setIsCreating(true)}>
            <Plus size={19} />
            Novo Produto
          </button>
          <button className="ghost-action">
            <Download size={19} />
            Exportar
          </button>
        </div>
      </section>

      <section className="product-stats">
        {stats.map(([title, value, subtitle, color, Icon]) => (
          <article className={`product-stat product-stat--${color}`} key={title}>
            <div>
              <Icon size={25} />
            </div>
            <p>{title}</p>
            <strong>{value}</strong>
            <span>{subtitle}</span>
          </article>
        ))}
      </section>

      <section className="products-panel">
        <div className="filters-row">
          <label className="search-field">
            <Search size={22} />
            <input
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar produto..."
              value={search}
            />
          </label>
          <label>
            <span>Status</span>
            <select
              onChange={(event) => setStatusFilter(event.target.value)}
              value={statusFilter}
            >
              {statusOptions.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Categoria</span>
            <select>
              <option>Todas</option>
            </select>
          </label>
          <label>
            <span>Ordenar por</span>
            <select>
              <option>Margem (maior)</option>
            </select>
          </label>
          <button className="ghost-action">
            <Filter size={18} />
            Filtros
          </button>
        </div>

        <table className="products-table">
          <thead>
            <tr>
              <th>Produto</th>
              <th>Categoria</th>
              <th>Preço de Venda</th>
              <th>Lucro por Venda</th>
              <th>Margem</th>
              <th>Vendas (30d)</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {displayedProducts.map((product) => {
              const metrics = calculateProduct(product);

              return (
                <tr key={product.id}>
                  <td>
                    <div className="product-cell">
                      <div>{product.emoji}</div>
                      <p>
                        {product.name}
                        {product.isExample && <span className="example-badge">Exemplo</span>}
                        {product.stage === "candidato" && (
                          <span className="example-badge stage-badge">Candidato</span>
                        )}
                        <span>{product.code}</span>
                      </p>
                    </div>
                  </td>
                  <td>{product.category}</td>
                  <td>{formatCurrency(product.price)}</td>
                  <td className={metrics.profit < 0 ? "negative" : "positive"}>
                    {formatCurrency(metrics.profit)}
                  </td>
                  <td
                    className={
                      metrics.margin < 0
                        ? "negative"
                        : metrics.status === "Margem baixa"
                          ? "warning-text"
                          : "positive"
                    }
                  >
                    {formatPercent(metrics.margin)}
                  </td>
                  <td>
                    {product.sales30d}
                    <span className="muted-block">{formatCurrency(metrics.revenue30d)}</span>
                  </td>
                  <td>
                    <span
                      className={`status-pill ${
                        metrics.status === "Prejuízo"
                          ? "danger"
                          : metrics.status === "Margem baixa"
                            ? "warning"
                            : "success"
                      }`}
                    >
                      {metrics.status}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        aria-label={`Ver ${product.name}`}
                        onClick={() => onNavigate("product-details", product.id)}
                      >
                        <Eye size={18} />
                      </button>
                      <button onClick={() => onNavigate("simulator", product.id)}>
                        <BarChart3 size={18} />
                      </button>
                      <button>
                        <MoreVertical size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <footer className="table-footer">
          <span>
            Mostrando {displayedProducts.length} de {summary.totalProducts} produtos
          </span>
          <div className="pagination">
            <button>
              <ChevronLeft size={18} />
            </button>
            <button className="active">1</button>
            <button>
              <ChevronRight size={18} />
            </button>
          </div>
          <label>
            Itens por página:
            <select>
              <option>10</option>
            </select>
            <ChevronDown size={16} />
          </label>
        </footer>
      </section>
    </AppShell>
  );
}

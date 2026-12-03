import { ArrowRight, Info, Plus } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import StatusBadge from "../components/StatusBadge";
import { valueClass } from "../components/statusStyles";
import { formatCurrency, formatPercent, summarizeProducts } from "../data/products";
import { calcOptions } from "../data/settings";
import { pathFor } from "../routes";

function ProductRow({ product, detail }) {
  return (
    <li>
      <span className="item-list__name">
        <Link to={pathFor("product-details", product.id)}>{product.name}</Link>
      </span>
      <span className={`num ${valueClass(product.metrics.status)}`}>{detail}</span>
      <StatusBadge status={product.metrics.status} />
    </li>
  );
}

// Início: responde "o que eu preciso decidir hoje?" com os seus dados.
export default function Dashboard({ products, settings }) {
  const summary = useMemo(
    () => summarizeProducts(products, calcOptions(settings)),
    [products, settings]
  );

  if (products.length === 0) {
    return (
      <AppShell>
        <header className="page-header">
          <div>
            <h1>Início</h1>
            <p>Saiba se um produto dá lucro antes de gastar dinheiro.</p>
          </div>
        </header>
        <div className="empty">
          <p>Nenhum produto cadastrado ainda.</p>
          <Link className="btn btn--primary" to="/produtos/novo">
            <Plus aria-hidden="true" size={16} />
            Cadastrar o primeiro
          </Link>
        </div>
      </AppShell>
    );
  }

  // Precisam de decisão: prejuízo primeiro, depois margem baixa; pior lucro no topo.
  const needsDecision = [...summary.loss, ...summary.lowMargin]
    .sort((a, b) => a.metrics.profit - b.metrics.profit)
    .slice(0, 5);
  const candidates = summary.calculated
    .filter((product) => product.stage === "candidato")
    .sort((a, b) => b.metrics.margin - a.metrics.margin)
    .slice(0, 5);
  const topProfit = summary.calculated
    .filter((product) => product.stage === "ativo" && product.metrics.profit30d > 0)
    .sort((a, b) => b.metrics.profit30d - a.metrics.profit30d)
    .slice(0, 3);
  const hasExamples = products.some((product) => product.isExample);

  const stats = [
    ["Lucro estimado (30 dias)", formatCurrency(summary.realProfit), summary.realProfit < 0 ? "value--bad" : ""],
    ["Faturamento estimado (30 dias)", formatCurrency(summary.totalRevenue), ""],
    ["Margem média ponderada", formatPercent(summary.averageMargin), summary.averageMargin < 0 ? "value--bad" : ""],
    ["Com prejuízo", `${summary.loss.length} de ${summary.totalProducts}`, summary.loss.length ? "value--bad" : ""],
  ];

  return (
    <AppShell>
      <header className="page-header">
        <div>
          <h1>Início</h1>
          <p>O que precisa da sua atenção, com base nos produtos cadastrados.</p>
        </div>
        <Link className="btn btn--primary" to="/produtos/novo">
          <Plus aria-hidden="true" size={16} />
          Novo produto
        </Link>
      </header>

      {hasExamples && (
        <p className="notice" role="note">
          <Info aria-hidden="true" size={18} />
          <span>
            Os números incluem produtos de <strong>exemplo</strong>. As vendas de 30 dias são
            as informadas em cada produto, não vêm do Mercado Livre.
          </span>
        </p>
      )}

      <section aria-label="Resumo" className="stats">
        {stats.map(([label, value, className]) => (
          <div className="stat" key={label}>
            <span>{label}</span>
            <strong className={className}>{value}</strong>
          </div>
        ))}
      </section>

      <div className="grid-2">
        <section className="card">
          <h2>Precisa de decisão</h2>
          {needsDecision.length === 0 ? (
            <p className="card__hint">Nenhum produto com prejuízo ou margem baixa.</p>
          ) : (
            <ul className="item-list">
              {needsDecision.map((product) => (
                <ProductRow
                  detail={`${formatCurrency(product.metrics.profit)} por venda`}
                  key={product.id}
                  product={product}
                />
              ))}
            </ul>
          )}
          {summary.lostProfitPotential > 0 && (
            <p className="card__hint">
              Se os produtos com prejuízo passassem para o preço mínimo da margem-alvo, mantendo
              as mesmas vendas, o lucro do mês subiria até{" "}
              <strong className="num">{formatCurrency(summary.lostProfitPotential)}</strong>.
              Preço maior costuma vender menos: trate como teto.
            </p>
          )}
        </section>

        <section className="card">
          <h2>Resultado do mês</h2>
          <div className="result-list">
            <p className="result-row">
              <span>Lucro dos produtos (30 dias)</span>
              <strong>{formatCurrency(summary.realProfit)}</strong>
            </p>
            <p className="result-row">
              <span>Custos fixos do mês</span>
              <strong>− {formatCurrency(summary.monthlyFixedCosts)}</strong>
            </p>
            <hr className="divider" />
            <p className="result-row result-row--big">
              <span>Sobra no mês</span>
              <strong className={summary.monthResult < 0 ? "value--bad" : "value--ok"}>
                {formatCurrency(summary.monthResult)}
              </strong>
            </p>
            {summary.monthlyFixedCosts > 0 && (
              <p className="card__hint">
                {summary.salesToCoverFixedCosts === null
                  ? "Com o lucro médio por venda atual (zero ou negativo), nenhuma quantidade de vendas cobre os custos fixos."
                  : `No lucro médio atual (${formatCurrency(summary.profitPerSale)} por venda), são necessárias ${summary.salesToCoverFixedCosts} vendas por mês só para pagar os custos fixos. Hoje são ${summary.totalSales}.`}
              </p>
            )}
          </div>
          {summary.monthlyFixedCosts === 0 && (
            <p className="card__hint">
              Nenhum custo fixo cadastrado. <Link to="/premissas">Adicionar em Premissas</Link>
            </p>
          )}
        </section>

        <section className="card">
          <h2>Candidatos (ainda não vendo)</h2>
          {candidates.length === 0 ? (
            <p className="card__hint">
              Cadastre produtos que você está pensando em vender com a etapa "Candidato" para
              compará-los aqui.
            </p>
          ) : (
            <ul className="item-list">
              {candidates.map((product) => (
                <ProductRow
                  detail={`margem ${formatPercent(product.metrics.margin)}`}
                  key={product.id}
                  product={product}
                />
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <h2>Mais lucrativos (30 dias)</h2>
          {topProfit.length === 0 ? (
            <p className="card__hint">Nenhum anúncio ativo com lucro e vendas informadas.</p>
          ) : (
            <ul className="item-list">
              {topProfit.map((product) => (
                <ProductRow
                  detail={formatCurrency(product.metrics.profit30d)}
                  key={product.id}
                  product={product}
                />
              ))}
            </ul>
          )}
          <Link className="btn" to="/produtos">
            Ver todos os produtos
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </section>
      </div>
    </AppShell>
  );
}

import { Info, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import StatusBadge from "../components/StatusBadge";
import { valueClass } from "../components/statusStyles";
import { calculateAffiliate, isCommissionVerified } from "../data/affiliate";
import { formatCurrency } from "../data/products";

export default function Affiliates({ affiliates, products, settings }) {
  const options = { lowMarginThreshold: settings.lowMarginThreshold };
  const productName = (id) => products.find((product) => product.id === id)?.name;

  return (
    <AppShell>
      <header className="page-header">
        <div>
          <h1>Afiliados</h1>
          <p>Divulgar o produto de outra pessoa e ganhar comissão, sem estoque.</p>
        </div>
        <Link className="btn btn--primary" to="/afiliados/novo">
          <Plus aria-hidden="true" size={16} />
          Nova oportunidade
        </Link>
      </header>

      <p className="notice" role="note">
        <Info aria-hidden="true" size={18} />
        <span>
          O número difícil não é a comissão, é o tráfego. Cliques e conversão aqui são
          estimativas suas. Confira as regras do programa (anúncio pago com a marca, janela
          do cookie) e identifique a divulgação como publicidade.
        </span>
      </p>

      {affiliates.length === 0 ? (
        <div className="empty">
          <p>Nenhuma oportunidade cadastrada.</p>
          <Link className="btn btn--primary" to="/afiliados/novo">
            Cadastrar a primeira
          </Link>
        </div>
      ) : (
        <section className="card">
          <div className="table-wrap">
            <table className="table table--stack">
              <thead>
                <tr>
                  <th scope="col">Oportunidade</th>
                  <th className="num" scope="col">Comissão por venda</th>
                  <th className="num" scope="col">Lucro estimado/mês</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {affiliates.map((item) => {
                  const result = calculateAffiliate(item, options);
                  const linked = productName(item.productId);
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="table__name">
                          <Link to={`/afiliados/${item.id}`}>{item.name || "Sem nome"}</Link>
                          <div className="table__tags">
                            {item.program && <span className="tag">{item.program}</span>}
                            {!isCommissionVerified(item) && <span className="tag">Comissão não conferida</span>}
                            {linked && <span className="tag tag--accent">Ligado a {linked}</span>}
                          </div>
                        </div>
                      </td>
                      <td className="num" data-label="Comissão por venda">
                        {formatCurrency(result.commissionPerSale)}
                      </td>
                      <td className={`num ${valueClass(result.status)}`} data-label="Lucro/mês">
                        {formatCurrency(result.profit)}
                      </td>
                      <td data-label="Status">
                        <StatusBadge status={result.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </AppShell>
  );
}

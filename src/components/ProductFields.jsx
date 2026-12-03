// Campos de custo usados no cadastro e na Análise. Ter um componente só
// evita dois formulários diferentes para os mesmos dados.

function NumberField({ label, field, value, onChange, step = "0.01", hint }) {
  return (
    <label className="field">
      {label}
      <input
        inputMode="decimal"
        min="0"
        onChange={(event) => onChange(field, event.target.value)}
        step={step}
        type="number"
        value={value}
      />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function ProductInfoFields({ value, onChange, autoFocusName = false }) {
  return (
    <div className="fields">
      <label className="field field--wide">
        Nome do produto
        <input
          autoFocus={autoFocusName}
          onChange={(event) => onChange("name", event.target.value)}
          placeholder="Ex.: Doce de Leite 500g"
          required
          value={value.name}
        />
      </label>
      <label className="field">
        Categoria
        <input
          onChange={(event) => onChange("category", event.target.value)}
          placeholder="Ex.: Alimentos"
          value={value.category}
        />
      </label>
      <label className="field">
        Etapa
        <select onChange={(event) => onChange("stage", event.target.value)} value={value.stage}>
          <option value="candidato">Candidato (ainda não vendo)</option>
          <option value="ativo">Anúncio ativo</option>
        </select>
      </label>
      <NumberField
        field="sales30d"
        label="Vendas em 30 dias"
        onChange={onChange}
        step="1"
        value={value.sales30d}
      />
    </div>
  );
}

export function ProductCostFields({ value, onChange }) {
  return (
    <div className="fields">
      <NumberField field="price" label="Preço de venda (R$)" onChange={onChange} value={value.price} />
      <NumberField field="productCost" label="Custo do produto (R$)" onChange={onChange} value={value.productCost} />
      <NumberField field="shippingCost" label="Frete (R$)" onChange={onChange} value={value.shippingCost} />
      <NumberField field="packagingCost" label="Embalagem e outros (R$)" onChange={onChange} value={value.packagingCost} />
      <NumberField field="adFee" label="Taxa fixa do anúncio (R$)" onChange={onChange} value={value.adFee} />
      <NumberField field="commissionRate" label="Comissão (%)" onChange={onChange} value={value.commissionRate} />
      <NumberField field="paymentRate" label="Taxa de pagamento (%)" onChange={onChange} value={value.paymentRate} />
      <label className="field">
        Imposto
        <select onChange={(event) => onChange("taxMode", event.target.value)} value={value.taxMode}>
          <option value="fixo">Valor fixo (R$)</option>
          <option value="percentual">Percentual do preço (%)</option>
        </select>
      </label>
      {value.taxMode === "percentual" ? (
        <NumberField field="taxRate" label="Imposto (%)" onChange={onChange} value={value.taxRate} />
      ) : (
        <NumberField field="taxes" label="Imposto (R$ por venda)" onChange={onChange} value={value.taxes} />
      )}
      <NumberField
        field="returnRate"
        label="Reserva p/ devoluções (%)"
        onChange={onChange}
        step="0.1"
        value={value.returnRate}
      />
    </div>
  );
}

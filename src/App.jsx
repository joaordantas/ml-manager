import AffiliateEditor from "./pages/AffiliateEditor";
import Affiliates from "./pages/Affiliates";
import Analysis from "./pages/Analysis";
import Compare from "./pages/Compare";
import Dashboard from "./pages/Dashboard";
import ImportCsv from "./pages/ImportCsv";
import ListingDraft from "./pages/ListingDraft";
import NewProduct from "./pages/NewProduct";
import NotFound from "./pages/NotFound";
import Products from "./pages/Products";
import Settings from "./pages/Settings";
import UndoToast from "./components/UndoToast";
import { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import { normalizeProduct } from "./data/products";
import { normalizeAffiliate } from "./data/affiliate";
import {
  loadAffiliates,
  loadProducts,
  loadSettings,
  migrateStorage,
  saveAffiliates,
  saveProducts,
  saveSettings,
} from "./data/storage";
import { pathFor } from "./routes";
import "./styles/app.css";

// Volta a rolagem para o topo sempre que a URL muda.
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// Lê o :id da URL e encontra o produto. Se não existir, mostra "não encontrado".
function ProductRoute({ products, render }) {
  const { id } = useParams();
  const product = products.find((current) => current.id === id);

  if (!product) return <NotFound message="Produto não encontrado." />;

  return render(product);
}

function AffiliateRoute({ affiliates, render }) {
  const { id } = useParams();
  const affiliate = affiliates.find((current) => current.id === id);

  if (!affiliate) return <NotFound message="Oportunidade não encontrada." />;

  return render(affiliate);
}

// Links antigos /simulador/:id continuam funcionando: vão para a Análise.
function SimulatorRedirect() {
  const { id } = useParams();
  return <Navigate replace to={pathFor("product-details", id)} />;
}

function App() {
  // A função dentro do useState só roda na primeira renderização
  // ("inicialização preguiçosa"): lemos o localStorage uma vez só.
  const [products, setProducts] = useState(() => {
    migrateStorage(localStorage);
    return loadProducts(localStorage);
  });
  const [settings, setSettings] = useState(() => loadSettings(localStorage));
  const [affiliates, setAffiliates] = useState(() => loadAffiliates(localStorage));
  // Último item excluído, para o "Desfazer": { kind, item, index }.
  const [lastDeleted, setLastDeleted] = useState(null);

  useEffect(() => {
    saveProducts(localStorage, products);
  }, [products]);

  useEffect(() => {
    saveSettings(localStorage, settings);
  }, [settings]);

  useEffect(() => {
    saveAffiliates(localStorage, affiliates);
  }, [affiliates]);

  function saveProduct(product) {
    const normalizedProduct = normalizeProduct(product);

    setProducts((currentProducts) => {
      const exists = currentProducts.some(
        (currentProduct) => currentProduct.id === normalizedProduct.id
      );

      if (exists) {
        return currentProducts.map((currentProduct) =>
          currentProduct.id === normalizedProduct.id ? normalizedProduct : currentProduct
        );
      }

      return [normalizedProduct, ...currentProducts];
    });
  }

  // Importação de CSV: acrescenta, não substitui.
  function addProducts(newProducts) {
    setProducts((current) => [...newProducts, ...current]);
  }

  function saveAffiliate(affiliate) {
    const normalized = normalizeAffiliate(affiliate);
    setAffiliates((current) =>
      current.some((item) => item.id === normalized.id)
        ? current.map((item) => (item.id === normalized.id ? normalized : item))
        : [normalized, ...current]
    );
  }

  // Excluir funciona igual para produtos e afiliados: guarda o item e a
  // posição para o "Desfazer". `setList` é o setState da lista certa.
  const lists = { product: [products, setProducts], affiliate: [affiliates, setAffiliates] };

  function deleteItem(kind, id) {
    const [list, setList] = lists[kind];
    const index = list.findIndex((item) => item.id === id);
    if (index === -1) return;

    setLastDeleted({ kind, item: list[index], index });
    setList((current) => current.filter((item) => item.id !== id));
  }

  // Devolve o item na mesma posição em que estava.
  function undoDelete() {
    if (!lastDeleted) return;
    const { kind, item, index } = lastDeleted;
    const [, setList] = lists[kind];
    setList((current) => [...current.slice(0, index), item, ...current.slice(index)]);
    setLastDeleted(null);
  }

  // useCallback mantém a mesma função entre renderizações; sem isso o timer
  // do aviso seria reiniciado a cada mudança de estado.
  const closeToast = useCallback(() => setLastDeleted(null), []);

  // Usado pela importação de backup: troca tudo de uma vez.
  function replaceAllData(nextProducts, nextSettings, nextAffiliates) {
    setProducts(nextProducts);
    if (nextSettings) setSettings(nextSettings);
    if (nextAffiliates) setAffiliates(nextAffiliates);
  }

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Dashboard products={products} settings={settings} />} />
        <Route path="/produtos" element={<Products products={products} settings={settings} />} />
        <Route
          path="/produtos/importar"
          element={<ImportCsv onAddProducts={addProducts} settings={settings} />}
        />
        <Route path="/comparar" element={<Compare products={products} settings={settings} />} />
        <Route
          path="/produtos/novo"
          element={<NewProduct onSaveProduct={saveProduct} settings={settings} />}
        />
        <Route
          path="/produtos/:id"
          element={
            <ProductRoute
              products={products}
              render={(product) => (
                // key={product.id}: ao trocar de produto, o React monta a tela
                // do zero, então o rascunho não carrega dados do anterior.
                <Analysis
                  key={product.id}
                  affiliates={affiliates.filter((item) => item.productId === product.id)}
                  onDeleteProduct={(id) => deleteItem("product", id)}
                  onSaveProduct={saveProduct}
                  product={product}
                  settings={settings}
                />
              )}
            />
          }
        />
        <Route
          path="/afiliados"
          element={<Affiliates affiliates={affiliates} products={products} settings={settings} />}
        />
        <Route
          path="/afiliados/novo"
          element={<AffiliateEditor onSave={saveAffiliate} products={products} settings={settings} />}
        />
        <Route
          path="/afiliados/:id"
          element={
            <AffiliateRoute
              affiliates={affiliates}
              render={(affiliate) => (
                <AffiliateEditor
                  affiliate={affiliate}
                  key={affiliate.id}
                  onDelete={(id) => deleteItem("affiliate", id)}
                  onSave={saveAffiliate}
                  products={products}
                  settings={settings}
                />
              )}
            />
          }
        />
        <Route
          path="/produtos/:id/anuncio"
          element={
            <ProductRoute
              products={products}
              render={(product) => (
                <ListingDraft
                  key={product.id}
                  onSaveProduct={saveProduct}
                  product={product}
                  settings={settings}
                />
              )}
            />
          }
        />
        <Route path="/simulador" element={<Navigate replace to="/produtos" />} />
        <Route path="/simulador/:id" element={<SimulatorRedirect />} />
        <Route
          path="/premissas"
          element={
            <Settings
              affiliates={affiliates}
              onChangeSettings={setSettings}
              onReplaceAllData={replaceAllData}
              products={products}
              settings={settings}
            />
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {lastDeleted && (
        <UndoToast
          message={`"${lastDeleted.item.name}" foi excluído.`}
          onClose={closeToast}
          onUndo={undoDelete}
        />
      )}
    </>
  );
}

export default App;

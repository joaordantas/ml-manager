import Analysis from "./pages/Analysis";
import Compare from "./pages/Compare";
import Dashboard from "./pages/Dashboard";
import ImportCsv from "./pages/ImportCsv";
import NewProduct from "./pages/NewProduct";
import NotFound from "./pages/NotFound";
import Products from "./pages/Products";
import Settings from "./pages/Settings";
import UndoToast from "./components/UndoToast";
import { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import { normalizeProduct } from "./data/products";
import {
  loadProducts,
  loadSettings,
  migrateStorage,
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
  // Último produto excluído, para o "Desfazer": { product, index }.
  const [lastDeleted, setLastDeleted] = useState(null);

  useEffect(() => {
    saveProducts(localStorage, products);
  }, [products]);

  useEffect(() => {
    saveSettings(localStorage, settings);
  }, [settings]);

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

  function deleteProduct(id) {
    const index = products.findIndex((product) => product.id === id);
    if (index === -1) return;

    setLastDeleted({ product: products[index], index });
    setProducts((current) => current.filter((product) => product.id !== id));
  }

  // Devolve o produto na mesma posição em que estava.
  function undoDelete() {
    if (!lastDeleted) return;
    const { product, index } = lastDeleted;
    setProducts((current) => [...current.slice(0, index), product, ...current.slice(index)]);
    setLastDeleted(null);
  }

  // useCallback mantém a mesma função entre renderizações; sem isso o timer
  // do aviso seria reiniciado a cada mudança de estado.
  const closeToast = useCallback(() => setLastDeleted(null), []);

  // Usado pela importação de backup: troca tudo de uma vez.
  function replaceAllData(nextProducts, nextSettings) {
    setProducts(nextProducts);
    if (nextSettings) setSettings(nextSettings);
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
                  onDeleteProduct={deleteProduct}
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
          message={`"${lastDeleted.product.name}" foi excluído.`}
          onClose={closeToast}
          onUndo={undoDelete}
        />
      )}
    </>
  );
}

export default App;

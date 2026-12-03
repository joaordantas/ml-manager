import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import ProductDetails from "./pages/ProductDetails";
import Products from "./pages/Products";
import Settings from "./pages/Settings";
import Simulator from "./pages/Simulator";
import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { normalizeProduct } from "./data/products";
import {
  loadProducts,
  loadSettings,
  migrateStorage,
  saveProducts,
  saveSettings,
} from "./data/storage";
import { pathFor } from "./routes";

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

  // key={product.id}: ao trocar de produto, o React monta o componente do
  // zero, então os formulários não ficam com dados do produto anterior.
  return render(product);
}

function App() {
  const routerNavigate = useNavigate();
  // A função dentro do useState só roda na primeira renderização
  // ("inicialização preguiçosa"): lemos o localStorage uma vez só.
  const [products, setProducts] = useState(() => {
    migrateStorage(localStorage);
    return loadProducts(localStorage);
  });
  const [settings, setSettings] = useState(() => loadSettings(localStorage));

  useEffect(() => {
    saveProducts(localStorage, products);
  }, [products]);

  useEffect(() => {
    saveSettings(localStorage, settings);
  }, [settings]);

  // As páginas continuam chamando onNavigate("products") etc.;
  // aqui isso vira uma mudança de URL.
  function navigate(page, productId) {
    routerNavigate(pathFor(page, productId));
  }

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

  // Usado pela importação de backup: troca tudo de uma vez.
  function replaceAllData(nextProducts, nextSettings) {
    setProducts(nextProducts);
    if (nextSettings) setSettings(nextSettings);
  }

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Dashboard onNavigate={navigate} products={products} />} />
        <Route
          path="/produtos"
          element={
            <Products
              onNavigate={navigate}
              onSaveProduct={saveProduct}
              products={products}
              settings={settings}
            />
          }
        />
        <Route
          path="/produtos/:id"
          element={
            <ProductRoute
              products={products}
              render={(product) => (
                <ProductDetails
                  key={product.id}
                  onNavigate={navigate}
                  onSaveProduct={saveProduct}
                  product={product}
                  settings={settings}
                />
              )}
            />
          }
        />
        <Route
          path="/simulador"
          element={
            products.length > 0 ? (
              <Navigate replace to={pathFor("simulator", products[0].id)} />
            ) : (
              <NotFound message="Cadastre um produto para usar o simulador." />
            )
          }
        />
        <Route
          path="/simulador/:id"
          element={
            <ProductRoute
              products={products}
              render={(product) => (
                <Simulator
                  key={product.id}
                  onNavigate={navigate}
                  onSaveProduct={saveProduct}
                  product={product}
                  products={products}
                  settings={settings}
                />
              )}
            />
          }
        />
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
    </>
  );
}

export default App;

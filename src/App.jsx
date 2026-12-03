import Dashboard from "./pages/Dashboard";
import ProductDetails from "./pages/ProductDetails";
import Products from "./pages/Products";
import Settings from "./pages/Settings";
import Simulator from "./pages/Simulator";
import { useEffect, useMemo, useState } from "react";
import { normalizeProduct } from "./data/products";
import {
  loadProducts,
  loadSettings,
  migrateStorage,
  saveProducts,
  saveSettings,
} from "./data/storage";

function App() {
  const [page, setPage] = useState("dashboard");
  const [selectedProductId, setSelectedProductId] = useState("doce-de-leite");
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

  const selectedProduct = useMemo(
    () => products.find((product) => product.id === selectedProductId) || products[0],
    [products, selectedProductId]
  );

  function navigate(nextPage, productId = selectedProductId) {
    if (productId) {
      setSelectedProductId(productId);
    }

    setPage(nextPage);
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

    setSelectedProductId(normalizedProduct.id);
  }

  // Usado pela importação de backup: troca tudo de uma vez.
  function replaceAllData(nextProducts, nextSettings) {
    setProducts(nextProducts);
    if (nextSettings) setSettings(nextSettings);
    setSelectedProductId(nextProducts[0]?.id ?? null);
  }

  if (page === "products") {
    return (
      <Products
        onNavigate={navigate}
        onSaveProduct={saveProduct}
        products={products}
        settings={settings}
      />
    );
  }

  if (page === "product-details" && selectedProduct) {
    return (
      <ProductDetails
        key={selectedProduct.id}
        onNavigate={navigate}
        onSaveProduct={saveProduct}
        product={selectedProduct}
        settings={settings}
      />
    );
  }

  if (page === "simulator" && selectedProduct) {
    return (
      <Simulator
        onNavigate={navigate}
        onSaveProduct={saveProduct}
        product={selectedProduct}
        products={products}
        settings={settings}
      />
    );
  }

  if (page === "settings") {
    return (
      <Settings
        onChangeSettings={setSettings}
        onNavigate={navigate}
        onReplaceAllData={replaceAllData}
        products={products}
        settings={settings}
      />
    );
  }

  return <Dashboard onNavigate={navigate} products={products} />;
}

export default App;

import Dashboard from "./pages/Dashboard";
import ProductDetails from "./pages/ProductDetails";
import Products from "./pages/Products";
import Simulator from "./pages/Simulator";
import { useEffect, useMemo, useState } from "react";
import {
  defaultProducts,
  normalizeProduct,
  STORAGE_KEY,
} from "./data/products";

function App() {
  const [page, setPage] = useState("dashboard");
  const [selectedProductId, setSelectedProductId] = useState("doce-de-leite");
  const [products, setProducts] = useState(() => {
    const savedProducts = localStorage.getItem(STORAGE_KEY);

    if (!savedProducts) {
      return defaultProducts.map(normalizeProduct);
    }

    try {
      return JSON.parse(savedProducts).map(normalizeProduct);
    } catch {
      return defaultProducts.map(normalizeProduct);
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }, [products]);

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

  if (page === "products") {
    return (
      <Products
        onNavigate={navigate}
        onSaveProduct={saveProduct}
        products={products}
      />
    );
  }

  if (page === "product-details") {
    return (
      <ProductDetails
        onNavigate={navigate}
        onSaveProduct={saveProduct}
        product={selectedProduct}
      />
    );
  }

  if (page === "simulator") {
    return (
      <Simulator
        onNavigate={navigate}
        onSaveProduct={saveProduct}
        product={selectedProduct}
        products={products}
      />
    );
  }

  return <Dashboard onNavigate={navigate} products={products} />;
}

export default App;

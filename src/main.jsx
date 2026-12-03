import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* O BrowserRouter liga o app à barra de endereço do navegador. */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

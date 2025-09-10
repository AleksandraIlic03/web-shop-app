import { HashRouter, Routes, Route } from "react-router-dom";
import ProductsPage from "./pages/ProductsPage/ProductsPage";
import ProductDetailsPage from "./pages/ProductDetailsPage/ProductDetailsPage"; 
import ProductCreatePage from "./pages/ProductCreatePage/ProductCreatePage";
import ProductEditPage from "./pages/ProductEditPage/ProductEditPage";
import "./App.css";

function App() {
  return (
    <div className="App">
      <HashRouter>
        <Routes>
          <Route path="/" element={<ProductsPage />} />
          <Route path="/details/:id" element={<ProductDetailsPage />} /> 
          <Route path="/create" element={<ProductCreatePage />} /> 
          <Route path="/edit/:id" element={<ProductEditPage />} />
        </Routes>
      </HashRouter>
    </div>
  );
}

export default App;

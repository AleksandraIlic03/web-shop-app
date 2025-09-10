import { HashRouter, Routes, Route } from "react-router-dom";
import ProductsPage from "./pages/ProductsPage/ProductsPage";
import ProductDetailsPage from "./pages/ProductDetailsPage/ProductDetailsPage"; 
import ProductCreatePage from "./pages/ProductCreatePage/ProductCreatePage";
import "./App.css";

function App() {
  return (
    <div className="App">
      <HashRouter>
        <Routes>
          <Route path="/" element={<ProductsPage />} />
          <Route path="/details/:id" element={<ProductDetailsPage />} /> 
            <Route path="/create" element={<ProductCreatePage />} /> 
        </Routes>
      </HashRouter>
    </div>
  );
}

export default App;

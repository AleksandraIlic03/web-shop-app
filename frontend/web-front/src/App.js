import { HashRouter, Routes, Route } from "react-router-dom";

import WelcomePage from "./pages/WelcomePage/WelcomePage";
import ProductsPage from "./pages/ProductsPage/ProductsPage";
import ProductDetailsPage from "./pages/ProductDetailsPage/ProductDetailsPage"; 
import ProductCreatePage from "./pages/ProductCreatePage/ProductCreatePage";
<<<<<<< HEAD
import ProductEditPage from "./pages/ProductEditPage/ProductEditPage";
=======


>>>>>>> feat/design
import "./App.css";

function App() {
  return (
    <div className="App">
      <HashRouter>
        <Routes>
          {/* Početna stranica */}
          <Route path="/" element={<WelcomePage message="Welcome to the Web Shop!" />} />

          <Route path="/products" element={<ProductsPage />} />
          <Route path="/details/:id" element={<ProductDetailsPage />} /> 
<<<<<<< HEAD
          <Route path="/create" element={<ProductCreatePage />} /> 
          <Route path="/edit/:id" element={<ProductEditPage />} />
=======
          <Route path="/create" element={<ProductCreatePage />} />


>>>>>>> feat/design
        </Routes>
      </HashRouter>
    </div>
  );
}

export default App;

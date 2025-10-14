import { HashRouter, Routes, Route } from "react-router-dom";
import WelcomePage from "./pages/WelcomePage/WelcomePage";
import ProductsPage from "./pages/ProductsPage/ProductsPage";
import ProductDetailsPage from "./pages/ProductDetailsPage/ProductDetailsPage"; 
import ProductCreatePage from "./pages/ProductCreatePage/ProductCreatePage";
import ProductEditPage from "./pages/ProductEditPage/ProductEditPage";
import LoginPage from "./pages/LoginPage/LoginPage";
import OffersPage from "./pages/OffersPage/OffersPage";
import PendingOrdersPage from "./pages/PendingOrdersPage/PendingOrdersPage"; 
import PurchasesPage from "./pages/PurchasesPage/PurchasesPage";
import ProfileUpdatePage from "./pages/ProfileUpdatePage/ProfileUpdatePage";
import "./App.css";

function App() {
  return (
    <div className="App">
      <HashRouter>
        <Routes>
          {/* Početna stranica */}
          <Route path="/" element={<WelcomePage message="Welcome to the Web Shop!" />} />

          <Route path="/products" element={<ProductsPage />} />
          <Route path="/offers" element={<OffersPage />} />
          <Route path="/details/:id" element={<ProductDetailsPage />} /> 
          <Route path="/create" element={<ProductCreatePage />} /> 
          <Route path="/edit/:id" element={<ProductEditPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/orders" element={<PendingOrdersPage />} />
          <Route path="/purchases" element={<PurchasesPage />} />
          <Route path="/profile" element={<ProfileUpdatePage />} />

        </Routes>
      </HashRouter>
    </div>
  );
}

export default App;

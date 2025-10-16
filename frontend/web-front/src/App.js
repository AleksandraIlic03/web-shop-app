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
import RateSellerPage from './pages/RateSellerPage/RateSellerPage';
import RateBuyerPage from './pages/RateBuyerPage/RateBuyerPage';
import SellerProfilePage from './pages/SellerProfilePage/SellerProfilePage';
import BuyerProfilePage from './pages/BuyerProfilePage/BuyerProfilePage';
import UsersListPage from './pages/UsersListPage/UsersListPage';
import SoldProductsPage from './pages/SoldProductsPage/SoldProductsPage';
import MyReviewsPage from './pages/MyReviewsPage/MyReviewsPage';
import MySellerReviewsPage from './pages/MySellerReviewsPage/MySellerReviewsPage';
import AdminDashboard from './pages/AdminDashboard/AdminDashboard';
import AdminReviewsPage from './pages/AdminReviewsPage/AdminReviewsPage';
import AdminReportsPage from './pages/AdminReportsPage/AdminReportsPage';
import SuspiciousUsersPage from './pages/SuspiciousUsersPage/SuspiciousUsersPage';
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
          <Route path="/rate-seller/:productId/:sellerId" element={<RateSellerPage />} />
          <Route path="/rate-buyer/:productId/:buyerId" element={<RateBuyerPage />} />
          <Route path="/seller-profile/:sellerId" element={<SellerProfilePage />} />
          <Route path="/buyer-profile/:buyerId" element={<BuyerProfilePage />} />
          <Route path="/users" element={<UsersListPage />} />
          <Route path="/sold-products" element={<SoldProductsPage />} />
          <Route path="/my-reviews" element={<MyReviewsPage />} />
          <Route path="/my-seller-reviews" element={<MySellerReviewsPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/reviews" element={<AdminReviewsPage />} />
          <Route path="/admin/reports" element={<AdminReportsPage />} />
          <Route path="/admin/suspicious" element={<SuspiciousUsersPage />} />

        </Routes>
      </HashRouter>
    </div>
  );
}

export default App;

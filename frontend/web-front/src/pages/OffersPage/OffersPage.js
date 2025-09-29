// src/pages/offers/OffersPage.js
import React, { useEffect, useReducer, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProductContainer from "./components/OffersContainer.js";
import { productActions, productsReducer } from "../ProductsPage/productsReducer.js";
import { useProductsList } from "../../hooks/useProductsList";
import "./OffersPage.css";

const UserDropdown = ({ username, handleLogout }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="user-dropdown">
      <div className="dropdown-toggle" onClick={() => setIsOpen(!isOpen)}>
        <span className="user-name">{username}</span>
        <span className="dropdown-arrow">{isOpen ? "▲" : "▼"}</span>
      </div>
      {isOpen && (
        <div className="dropdown-menu">
          <button className="logout-button-dropdown" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default function OffersPage() {
  const [products, dispatch] = useReducer(productsReducer, []);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();
  const productsList = useProductsList();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(user);
  }, []);

  // filtriramo samo proizvode tipa AUKCIJA
  useEffect(() => {
    if (productsList && productsList.length > 0) {
      const auctionProducts = productsList.filter(
        (p) => p.saleType === "AUKCIJA" && p.offers && p.offers.length > 0
      );
      dispatch({ type: productActions.SET, payload: auctionProducts });
    }
  }, [productsList]);

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("authToken");
    setCurrentUser(null);
    navigate("/", { replace: true });
  };

  return (
    <div id="offers-page">
      <header className="products-header">
        <div className="header-left">
          <span className="logo-text">WebShop</span>

                <button
                  className="nav-button home-button"
                  onClick={() => navigate("/products")}>
                  Lista proizvoda
                </button>


        </div>

        <div className="header-right">
          {currentUser && (
            <UserDropdown
              username={currentUser.username}
              handleLogout={handleLogout}
            />
          )}
          <span className="cart-icon">🛒</span>
        </div>
      </header>

      <div id="products">
        <div>
          <h3>Aukcije</h3>
          <ProductContainer products={products} />
        </div>
      </div>
    </div>
  );
}

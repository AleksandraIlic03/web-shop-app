// ProductsPage.jsx

import React, { useEffect, useReducer, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProductContainer from "./components/ProductContainer";
import { productActions, productsReducer } from "./productsReducer.js";
import { useProductsList } from "../../hooks/useProductsList";
import "./ProductsPage.css";

const UserDropdown = ({ username, handleLogout }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="user-dropdown">
      <div className="dropdown-toggle" onClick={() => setIsOpen(!isOpen)}>
        <span className="user-name">{username}</span>
        <span className="dropdown-arrow">{isOpen ? '▲' : '▼'}</span>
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

export default function ProductsPage() {
  const [products, dispatch] = useReducer(productsReducer, []);
  const [currentUser, setCurrentUser] = useState(null); 
  const navigate = useNavigate();
  const productsList = useProductsList();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(user);
  }, []);

  useEffect(() => {
    if (!productsList) return;
  
    let filtered = productsList.filter(p => p.status === "Na prodaju");
  
    if (currentUser && currentUser.role === "PRODAVAC") {
      filtered = filtered.filter(p => p.sellerId === currentUser.id);
    }
  
    dispatch({ type: productActions.SET, payload: filtered });
  }, [productsList, currentUser, dispatch]);
  
  

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("authToken");
    setCurrentUser(null);
    navigate("/", { replace: true });
  };

  return (
    <div id="web-shop">
      <header className="products-header">
        <div className="header-left">
          <span className="logo-text">WebShop</span> 
          
          <button className="nav-button home-button" onClick={() => navigate("/products")}>
            Home
          </button>

          {currentUser && currentUser.role === "PRODAVAC" && (
            <button
              className="nav-button offers-button"
              onClick={() => navigate("/offers")}
            >
              Offers
            </button>
          )}

            {currentUser && currentUser.role === "PRODAVAC" && (
                <button className="nav-button orders-nav-button" onClick={() => navigate("/orders")}>
                  Porudžbine na obradi
                </button>
              )}
        </div>

        <div className="header-right">
          {currentUser && currentUser.role === "KUPAC" && ( 
          <button
          className="nav-button cart-button" 
          onClick={() => navigate("/purchases")}
          >
              🛒
          </button>
          )}

  {currentUser && (
   <UserDropdown username={currentUser.username} handleLogout={handleLogout} />
   )}
</div>
      </header>

      <div id="products">
        
        <h3>Lista proizvoda</h3>
        <ProductContainer products={products} />
        
      </div>

      {currentUser && currentUser.role === "PRODAVAC" && (
        <button className="add-button" onClick={() => navigate("/create")}>
          Dodaj proizvod
        </button>
      )}
    </div>
  );
}
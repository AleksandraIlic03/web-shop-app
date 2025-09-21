import React, { useEffect, useReducer } from "react";
import { useNavigate } from "react-router-dom";
import ProductContainer from "./components/ProductContainer";
import { productActions, productsReducer } from "./productsReducer";
import { useProductsList } from "../../hooks/useProductsList";
import "./ProductsPage.css";

export default function ProductsPage() {
  const [products, dispatch] = useReducer(productsReducer, []);
  const [currentUser, setCurrentUser] = React.useState(null);
  const navigate = useNavigate();
  const productsList = useProductsList();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(user);
  }, []);

  useEffect(() => {
    dispatch({ type: productActions.SET, payload: productsList });
  }, [productsList]);

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("authToken"); 
    setCurrentUser(null);
    navigate("/", { replace: true });
  };

  return (
    <div id="web-shop">
      <header className="products-header">
        WebShop
        <div className="header-buttons">
          <button className="home-button" onClick={() => navigate("/")}>
            Home
          </button>
          {currentUser && (
            <>
              <button className="logout-button" onClick={handleLogout}>
                Logout
              </button>
              <span className="user-name">{currentUser.username} </span>
            </>
          )}
        </div>
      </header>

      <div id="products">
        <div>
          <h3>Lista proizvoda</h3>
          <ProductContainer products={products} />
        </div>
      </div>

      {currentUser && currentUser.role === "PRODAVAC" && (
      <button className="add-button" onClick={() => navigate("/create")}>
        Dodaj proizvod
      </button>
      )}
    </div>
  );
}

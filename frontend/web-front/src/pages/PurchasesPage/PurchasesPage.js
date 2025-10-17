import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import PurchasesContainer from "./components/PurchasesContainer.js";
import "./PurchasesPage.css";
import logoutAndRedirect from "../../utils/logout";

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

export default function PurchasesPage() {
  const [products, setProducts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(user);
  }, []);

  const loadMyPurchases = useCallback(async () => {
    try {
      setLoading(true);
      
      const response = await fetch('http://localhost:3000/products');
      const allProducts = await response.json();
      
      console.log('Svi proizvodi:', allProducts);
      console.log('Moj ID:', currentUser.id);
      
      // Filtriraj moje kupovine
      const myPurchases = allProducts.filter(product => {
        const buyerIdMatch = product.buyerId === currentUser.id.toString() || product.buyerId === currentUser.id;
        const isValidStatus = product.status === 'Prodato' || product.status === 'Obrada';
        console.log(`${product.name}: buyerMatch=${buyerIdMatch}, statusMatch=${isValidStatus}`);
        return buyerIdMatch && isValidStatus;
      });
      
      console.log('Moje kupovine:', myPurchases);

      // Učitaj sve recenzije koje je ovaj kupac ostavio
      try {
        const reviewsResponse = await fetch(`http://localhost:3000/reviews/buyer/${currentUser.id}`);
        const userReviews = await reviewsResponse.json();
        
        // Dodaj flag da li je recenzija već ostavljena
        const purchasesWithReviewFlag = myPurchases.map(product => ({
          ...product,
          hasReview: userReviews.some(review => review.proizvodId === product.id)
        }));
        
        setProducts(purchasesWithReviewFlag);
      } catch (reviewError) {
        console.log('Greška pri učitavanju recenzija, koristim proizvode bez flagova:', reviewError);
        setProducts(myPurchases);
      }
      
      setLoading(false);
      
    } catch (error) {
      console.error('Greška pri učitavanju kupovina:', error);
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      loadMyPurchases();
    }
  }, [currentUser, loadMyPurchases]);

  const handleLogout = () => {
    logoutAndRedirect(navigate);
  };

  if (loading) {
    return <div>Učitavaju se kupovine...</div>;
  }

  return (
    <div id="purchases-page">
      <header className="products-header">
        <div className="header-left">
          <span className="logo-text">WebShop</span> 
          
          <button className="nav-button home-button" onClick={() => navigate("/products")}>
            Home
          </button>

          <button
            className="nav-button users-button"
            onClick={() => navigate("/users")}
          >
            Users
          </button>

          {currentUser && currentUser.role === "PRODAVAC" && (
            <>
              <button
                className="nav-button offers-button"
                onClick={() => navigate("/offers")}
              >
                Offers
              </button>

              <button className="nav-button orders-nav-button" onClick={() => navigate("/orders") }>
                Requests
              </button>

              <button
                className="nav-button sold-button"
                onClick={() => navigate("/sold-products")}
              >
                Sold
              </button>
            </>
          )}

          {currentUser && (
            currentUser.role === "KUPAC" ? (
              <button className="nav-button my-reviews-button" onClick={() => navigate("/my-reviews")}>My Reviews</button>
            ) : currentUser.role === "PRODAVAC" ? (
              <button className="nav-button my-reviews-button" onClick={() => navigate("/my-seller-reviews")}>My Reviews</button>
            ) : null
          )}

          {currentUser && currentUser.role === "PRODAVAC" && (
            <button className="nav-button profile-button" onClick={() => navigate("/profile-update") }>
              Profil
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
        <div>
          <h3>Moje kupovine</h3>
          <PurchasesContainer products={products} />
        </div>
      </div>
    </div>
  );
}
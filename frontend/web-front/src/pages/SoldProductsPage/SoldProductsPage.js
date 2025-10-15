import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./SoldProductsPage.css";

export default function SoldProductsPage() {
  const [soldProducts, setSoldProducts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [buyers, setBuyers] = useState({});
  const [reviewsGiven, setReviewsGiven] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(user);
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    const loadSoldProducts = async () => {
      try {
        const productsRes = await axios.get("http://localhost:3000/products");
        const sold = productsRes.data.filter(
          (p) => p.sellerId === currentUser.id && p.status === "Prodato"
        );
        setSoldProducts(sold);

        // Učitaj recenzije koje je prodavac dao
        const reviewsRes = await axios.get(`http://localhost:3000/reviews/buyer/${currentUser.id}`);
        setReviewsGiven(reviewsRes.data);

        // Učitaj kupce
        const buyersData = {};
        for (const product of sold) {
          if (product.buyerId && !buyersData[product.buyerId]) {
            try {
              const buyerRes = await axios.get(`http://localhost:3000/user/${product.buyerId}`);
              buyersData[product.buyerId] = buyerRes.data;
            } catch (error) {
              console.error(`Error loading buyer ${product.buyerId}:`, error);
            }
          }
        }
        setBuyers(buyersData);
      } catch (error) {
        console.error("Error loading sold products:", error);
      }
    };

    loadSoldProducts();
  }, [currentUser]);

  const hasReviewedBuyer = (productId) => {
    return reviewsGiven.some((review) => review.proizvodId === productId);
  };

  const handleRateBuyer = (product) => {
    navigate(`/rate-buyer/${product.id}/${product.buyerId}`);
  };

  return (
    <div className="sold-products-page">
      <button className="back-button" onClick={() => navigate("/products")}>
        ← Nazad
      </button>

      <div className="page-header">
        <h1>Prodati proizvodi</h1>
        <p>Proizvodi koje ste prodali i možete oceniti kupce</p>
      </div>

      {soldProducts.filter((product) => !hasReviewedBuyer(product.id)).length === 0 ? (
        <p className="no-products">
          {soldProducts.length === 0 
            ? "Nemate prodatih proizvoda." 
            : "Sve kupce ste već ocenili!"}
        </p>
      ) : (
        <div className="products-grid">
          {soldProducts
            .filter((product) => !hasReviewedBuyer(product.id))
            .map((product) => {
              const buyer = buyers[product.buyerId];

              return (
                <div key={product.id} className="product-card">
                  <div className="product-image-container">
                    <img
                      src={
                        product.image && product.image.startsWith("http")
                          ? product.image
                          : `http://localhost:3000${product.image || ""}`
                      }
                      alt={product.name}
                      className="product-image"
                      onError={(e) => {
                        e.target.src = "http://localhost:3000/data/imagesOfProducts/default.jpg";
                      }}
                    />
                  </div>

                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p className="price">{product.price} RSD</p>

                    {buyer && (
                      <div className="buyer-info">
                        <p className="buyer-label">Kupac:</p>
                        <p className="buyer-name">
                          {buyer.firstName} {buyer.lastName}
                        </p>
                        <p className="buyer-username">@{buyer.username}</p>
                      </div>
                    )}

                    <button
                      className="rate-button"
                      onClick={() => handleRateBuyer(product)}
                    >
                      Oceni kupca
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}

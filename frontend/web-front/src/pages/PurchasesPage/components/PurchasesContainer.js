// src/pages/purchases/components/PurchasesContainer.js
import React from "react";
import { useNavigate } from "react-router-dom";
import "./PurchasesContainer.css";
import axios from "axios";

export default function PurchasesContainer({ products }) {
  const navigate = useNavigate();

  const productsToShow = products.filter(
    (p) => p.status === "Obrada" || (p.status === "Prodato" && !p.hasReview)
  );

  if (!products || products.length === 0) {
    return <div>Nema kupovina.</div>;
  }

  if (productsToShow.length === 0) {
    return <div className="no-products-message">Sve proizvode ste već ocenili ili obradili!</div>;
  }

  const handleCancelPurchase = async (id) => {
    try {
      await axios.post(`http://localhost:3000/products/${id}/cancelPurchase`);
      alert("Porudžbina je otkazana. Proizvod je vraćen u status 'U PRODAJI'.");
      window.location.reload();
    } catch (err) {
      alert(err.response?.data?.message || "Greška pri otkazivanju porudžbine");
    }
  };

  const handleRateSeller = (product) => {
    navigate(`/rate-seller/${product.id}/${product.sellerId}`);
  };

  return (
    <div className="purchases-container">
      {productsToShow.map((p) => (
        <div key={p.id} className="purchase-card">
            <div className="purchase-image-container">
              <img
                src={
                  p.image && p.image.startsWith('http')
                    ? p.image
                    : `http://localhost:3000${p.image || ''}`
                }
                alt={p.name}
                className="purchase-image"
                onError={(e) => {
                  console.log('Greška pri učitavanju slike:', p.image);
                  e.target.src = 'http://localhost:3000/data/imagesOfProducts/default.jpg';
                }}
              />
            </div>
            
            <div className="purchase-details">
              <h3 className="purchase-name">{p.name}</h3>
              <p className="purchase-price">{p.price} RSD</p>
              <p className="purchase-status">Status: {p.status}</p>
            </div>
            
            <div className="purchase-actions">
              {p.status === "Obrada" && (
                <button
                  className="cancel-button"
                  onClick={() => handleCancelPurchase(p.id)}
                >
                  Otkaži porudžbinu
                </button>
              )}

              {p.status === "Prodato" && !p.hasReview && (
                <button
                  className="rate-button"
                  onClick={() => handleRateSeller(p)}
                >
                  Oceni prodavca
                </button>
              )}
            </div>
          </div>
        ))}
    </div>
  );
}

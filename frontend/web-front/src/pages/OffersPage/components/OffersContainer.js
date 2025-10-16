import "./OffersContainer.css";
import axios from "axios";   
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function OffersContainer({ products }) {
  const navigate = useNavigate();
  const [expandedAuctions, setExpandedAuctions] = useState({});

  if (!products || products.length === 0) {
    return <div className="no-auctions">Nema aukcija za prikaz.</div>;
  }

  const handleEndAuction = async (id) => {
    try {
      await axios.post(`http://localhost:3000/products/${id}/endAuction`);
      alert("Aukcija uspešno završena. Status je sada 'Obrada'.");
      window.location.reload();
      navigate("/offers", { replace: true });
    } catch (err) {
      alert(err.response?.data?.message || "Greška pri završavanju aukcije");
    }
  };

  const toggleOffers = (productId) => {
    setExpandedAuctions(prev => ({
      ...prev,
      [productId]: !prev[productId]
    }));
  };

  // Sortiraj ponude po ceni (od najviše prema najnižoj)
  const getSortedOffers = (offers) => {
    if (!offers || offers.length === 0) return [];
    return [...offers].sort((a, b) => b.price - a.price);
  };

  return (
    <div className="offers-container">
      {products.map((p) => {
        const sortedOffers = getSortedOffers(p.offers);
        const isExpanded = expandedAuctions[p.id];
        
        return (
          <div key={p.id} className="auction-card">
            <div className="auction-header" onClick={() => toggleOffers(p.id)}>
              <div className="auction-details">
                <h3 className="auction-name">{p.name}</h3>
                <p className="auction-price">Početna cena: {p.price} RSD</p>
                <p className="offers-count">
                  {sortedOffers.length} {sortedOffers.length === 1 ? 'ponuda' : 'ponuda'}
                </p>
              </div>
              <div className="expand-arrow">
                {isExpanded ? "▲" : "▼"}
              </div>
            </div>

            {isExpanded && (
              <div className="offers-list">
                {sortedOffers.length > 0 ? (
                  sortedOffers.map((offer, index) => (
                    <div key={offer.id || index} className="offer-item">
                      <div className="offer-info">
                        <span className="offer-buyer">Kupac: {offer.buyerName || 'Nepoznat'}</span>
                        <span className="offer-price">{offer.price} RSD</span>
                      </div>
                      <div className="offer-date">
                        {new Date(offer.dateCreated).toLocaleDateString('sr-RS', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-offers">Nema ponuda za ovu aukciju.</div>
                )}
              </div>
            )}

            <div className="auction-actions">
              <button
                className="end-auction-btn"
                onClick={() => handleEndAuction(p.id)} 
              >
                Završi aukciju
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
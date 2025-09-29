// src/pages/purchases/components/PurchasesContainer.js
import "./PurchasesContainer.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function PurchasesContainer({ products }) {
  const navigate = useNavigate();

  if (!products || products.length === 0) {
    return <div>Nema kupovina u obradi.</div>;
  }

  const handleCancelPurchase = async (id) => {
    try {
      await axios.post(`http://localhost:3000/products/${id}/cancelPurchase`);
      alert("Porudžbina je otkazana. Proizvod je vraćen u status 'U PRODAJI'.");
      window.location.reload(); // osveži listu
    } catch (err) {
      alert(err.response?.data?.message || "Greška pri otkazivanju porudžbine");
    }
  };

  return (
    <div className="purchases-container">
      {products.map((p) => (
        <div key={p.id} className="purchase-card">
          <div className="purchase-details">
            <h3 className="purchase-name">{p.name}</h3>
            <p className="purchase-price">{p.price} RSD</p>
            <p className="purchase-status">Status: {p.status}</p>
          </div>
          <div className="purchase-actions">
            <button
              className="details"
              onClick={() => handleCancelPurchase(p.id)}
            >
              Otkaži porudžbinu
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

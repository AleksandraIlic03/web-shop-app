import "./OffersContainer.css";
import axios from "axios";   
import { useNavigate } from "react-router-dom";

export default function OffersContainer({ products }) {
  const navigate = useNavigate();

  if (!products || products.length === 0) {
    return <div>Nema aukcija za prikaz.</div>;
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

  return (
    <div className="offers-container">
      {products.map((p) => (
        <div key={p.id} className="auction-card">
          <div className="auction-details">
            <h3 className="auction-name">{p.name}</h3>
            <p className="auction-price">{p.price} RSD</p>
          </div>
          <div className="auction-actions">
            <button
              className="end-auction-btn"
              onClick={() => handleEndAuction(p.id)} 
            >
              Kraj aukcije
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
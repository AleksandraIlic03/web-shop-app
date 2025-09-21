import "./ProductContainer.css";
import { useNavigate } from "react-router-dom";

export default function ProductContainer({ products }) {
  const navigate = useNavigate();

  if (products.length === 0) {
    return <div>Nema proizvoda za prikaz.</div>;
  }

  return (
    <div className="product-container">
      {products.map((p) => (
        <div key={p.id} className="product-card">
          <div className="product-details">
            <h3 className="product-name">{p.name}</h3>
            <p className="product-price">{p.price} RSD</p>
          </div>
          <div className="product-actions">
            <button className="details" onClick={() => navigate(`/details/${p.id}`)}>
              Prikaži proizvod
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

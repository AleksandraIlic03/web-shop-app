import "./ProductContainer.css";
import { useNavigate } from "react-router-dom";

export default function ProductContainer({ products }) {
  const navigate = useNavigate();

  return (
    <div className="product-container">
      {products.map((p) => (
        <div key={p.id} className="product-card">
          <div className="product-image-wrapper">
            <img 
              src={p.image ? `http://localhost:3000${p.image}` : "/images/default.jpg"} 
              alt={p.name} 
              className="product-image"
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(`/details/${p.id}`)}
              onError={(e) => {
                e.target.src = "/images/default.jpg";
              }}
            />
          </div>

          <div className="product-details">
            <h3 className="product-name">{p.name}</h3>
            <p className="product-price">{p.price} RSD</p>
          </div>
        </div>
      ))}
    </div>
  );
}
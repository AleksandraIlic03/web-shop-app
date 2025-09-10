import { Link } from "react-router-dom";
import "./WelcomePage.css"; // Dodaj CSS fajl


export default function WelcomePage({ message }) {
  return (
    <div className="welcome-container">
      <h1 className="welcome-message">{message}</h1>
      <Link to="/products" className="products-link">
        <button className="products-button">Pogledaj proizvode</button>
      </Link>

    </div>
  );
}

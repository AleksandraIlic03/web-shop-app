import { Link } from "react-router-dom";
import "./WelcomePage.css";

export default function WelcomePage({ message }) {
  return (
    <div className="welcome-container">
      <h1 className="welcome-message">{message}</h1>

      <Link to="/products" className="button-link">
        <button className="welcome-button">Pogledaj proizvode</button>
      </Link>

      <Link to="/login" className="button-link">
        <button className="welcome-button">Prijavi se</button>
      </Link>
    </div>
  );
}

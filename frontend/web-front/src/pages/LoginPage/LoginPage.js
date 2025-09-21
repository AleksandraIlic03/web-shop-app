import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./LoginPage.css";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("Korisničko ime i lozinka su obavezni");
      return;
    }

    try {
      const res = await axios.post("http://localhost:3000/user/login", {
        username,
        password,
      });

      const user = res.data;
      localStorage.setItem("currentUser", JSON.stringify(user));

      navigate("/products");
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Neispravno korisničko ime ili lozinka"
      );
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <h1>Prijava</h1>
        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label>Korisničko ime:</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Unesite korisničko ime"
            />
          </div>
          <div className="form-group">
            <label>Lozinka:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Unesite lozinku"
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button type="submit" className="login-button">Prijavi se</button>
        </form>

        {/* Dugme za povratak na početnu stranu */}
        <button 
          className="back-button"
          onClick={() => navigate("/")}
          style={{ marginTop: "15px" }}
        >
          Nazad
        </button>
      </div>
    </div>
  );
}

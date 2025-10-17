import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./RateBuyerPage.css";

export default function RateBuyerPage() {
  const { productId, buyerId } = useParams();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [product, setProduct] = useState(null);
  const [buyer, setBuyer] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(user);
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        try {
          const productRes = await axios.get(`http://localhost:3000/products/${productId}`);
          setProduct(productRes.data);
        } catch (err) {
          if (err.response && err.response.status === 404) {
            try {
              const allRes = await axios.get(`http://localhost:3000/products/debug`);
              const found = (allRes.data || []).find(p => String(p.id) === String(productId));
              if (found) setProduct(found);
              else throw err;
            } catch (err2) {
              throw err; // rethrow original
            }
          } else {
            throw err;
          }
        }

        const buyerRes = await axios.get(`http://localhost:3000/user/${buyerId}`);
        setBuyer(buyerRes.data);
      } catch (error) {
        console.error("Greška pri učitavanju:", error);
        alert("Greška pri učitavanju podataka");
      }
    };

    loadData();
  }, [productId, buyerId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (rating === 0) {
      alert("Molimo izaberite ocenu od 1 do 5");
      return;
    }

    try {
      const reviewData = {
        rating,
        comment,
        reviewedUserId: buyerId,
        productId,
        reviewType: "KUPAC"
      };

      await axios.post(
        "http://localhost:3000/reviews",
        reviewData,
        {
          headers: {
            "x-user-data": JSON.stringify(currentUser),
          },
        }
      );

      alert("Recenzija je uspešno poslata!");
      navigate("/sold-products", { state: { refresh: true } });
    } catch (error) {
      console.error("Greška pri slanju recenzije:", error);
      alert(error.response?.data?.error || "Greška pri slanju recenzije");
    }
  };

  if (!product || !buyer) {
    return <div className="loading">Učitavanje...</div>;
  }

  return (
    <div className="rate-buyer-page">
      <div className="rate-buyer-container">
        <h1>Ocenite kupca</h1>

        <div className="buyer-info-card">
          <h3>Kupac: {buyer.firstName} {buyer.lastName}</h3>
          <p>@{buyer.username}</p>
          {buyer.about && <p className="buyer-about">{buyer.about}</p>}
        </div>

        <div className="product-info-card">
          <h3>Proizvod: {product.name}</h3>
          <p>Cena: {product.price} RSD</p>
        </div>

        <form onSubmit={handleSubmit} className="rate-form">
          <div className="rating-selector">
            <label>Ocena:</label>
            <div className="stars-container">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`star ${rating >= star ? "selected" : ""}`}
                  onClick={() => setRating(star)}
                >
                  ★
                </span>
              ))}
            </div>
            <p className="rating-text">{rating > 0 ? `${rating}/5` : "Kliknite na zvezdu"}</p>
          </div>

          <div className="comment-section">
            <label htmlFor="comment">Komentar (opciono):</label>
            <textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ostavite komentar o kupcu..."
              rows="5"
            />
          </div>

          <div className="button-group">
            <button type="submit" className="submit-button">
              Pošalji recenziju
            </button>
            <button 
              type="button" 
              className="back-button"
              onClick={() => navigate("/sold-products")}
            >
              Nazad
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

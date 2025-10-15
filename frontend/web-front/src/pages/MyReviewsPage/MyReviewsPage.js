import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./MyReviewsPage.css";

export default function MyReviewsPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [reviewsGiven, setReviewsGiven] = useState([]);
  const [reviewsReceived, setReviewsReceived] = useState([]);
  const [sellers, setSellers] = useState({});
  const [products, setProducts] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user || user.role !== "KUPAC") {
      alert("Samo kupci mogu pristupiti ovoj stranici");
      navigate("/products");
      return;
    }
    setCurrentUser(user);
  }, [navigate]);

  const loadReviews = useCallback(async () => {
    if (!currentUser) return;

    try {
      // Učitaj recenzije koje je kupac dao prodavcima
      const givenRes = await axios.get(`http://localhost:3000/reviews/buyer/${currentUser.id}`);
      setReviewsGiven(givenRes.data);

      // Učitaj SVE recenzije koje je kupac dobio od prodavaca
      const receivedRes = await axios.get(`http://localhost:3000/reviews/for-buyer/${currentUser.id}`);
      const allReceivedReviews = receivedRes.data;

      // Filtriraj recenzije koje je kupac dobio - samo od prodavaca kojima je i on dao recenziju
      const sellerIdsGivenReviews = new Set(
        givenRes.data.map((review) => review.korisnikDobioRecenziju)
      );

      const filteredReceivedReviews = allReceivedReviews.filter((review) =>
        sellerIdsGivenReviews.has(review.korisnikDaoRecenziju)
      );

      setReviewsReceived(filteredReceivedReviews);

      // Učitaj podatke o prodavcima i proizvodima
      const sellersData = {};
      const productsData = {};

      // Za recenzije koje je kupac dao
      for (const review of givenRes.data) {
        if (review.korisnikDobioRecenziju && !sellersData[review.korisnikDobioRecenziju]) {
          try {
            const sellerRes = await axios.get(`http://localhost:3000/user/${review.korisnikDobioRecenziju}`);
            sellersData[review.korisnikDobioRecenziju] = sellerRes.data;
          } catch (error) {
            console.error(`Greška pri učitavanju prodavca ${review.korisnikDobioRecenziju}:`, error);
          }
        }

        if (review.proizvodId && !productsData[review.proizvodId]) {
          try {
            const productRes = await axios.get(`http://localhost:3000/products/${review.proizvodId}`);
            productsData[review.proizvodId] = productRes.data;
          } catch (error) {
            console.error(`Greška pri učitavanju proizvoda ${review.proizvodId}:`, error);
          }
        }
      }

      // Za recenzije koje je kupac dobio
      for (const review of filteredReceivedReviews) {
        if (review.korisnikDaoRecenziju && !sellersData[review.korisnikDaoRecenziju]) {
          try {
            const sellerRes = await axios.get(`http://localhost:3000/user/${review.korisnikDaoRecenziju}`);
            sellersData[review.korisnikDaoRecenziju] = sellerRes.data;
          } catch (error) {
            console.error(`Greška pri učitavanju prodavca ${review.korisnikDaoRecenziju}:`, error);
          }
        }

        if (review.proizvodId && !productsData[review.proizvodId]) {
          try {
            const productRes = await axios.get(`http://localhost:3000/products/${review.proizvodId}`);
            productsData[review.proizvodId] = productRes.data;
          } catch (error) {
            console.error(`Greška pri učitavanju proizvoda ${review.proizvodId}:`, error);
          }
        }
      }

      setSellers(sellersData);
      setProducts(productsData);
    } catch (error) {
      console.error("Greška pri učitavanju recenzija:", error);
      alert("Greška pri učitavanju recenzija");
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      loadReviews();
    }
  }, [currentUser, loadReviews]);

  const renderStars = (rating) => {
    return "⭐".repeat(rating) + "☆".repeat(5 - rating);
  };

  if (!currentUser) {
    return <div className="loading">Učitavanje...</div>;
  }

  return (
    <div className="my-reviews-page">
      <button 
        className="back-button" 
        onClick={() => navigate("/products")}
      >
        ← Nazad
      </button>

      <h1>Moje recenzije</h1>

      <div className="reviews-given-section">
        <h2>Recenzije koje sam dao prodavcima ({reviewsGiven.length})</h2>

        {reviewsGiven.length === 0 ? (
          <p className="no-reviews">Još niste ostavili nijednu recenziju.</p>
        ) : (
          <div className="reviews-list">
            {reviewsGiven.map((review) => {
              const seller = sellers[review.korisnikDobioRecenziju];
              const product = products[review.proizvodId];
              return (
                <div key={review.id} className="review-card">
                  <div className="review-header">
                    <span className="review-stars">{renderStars(review.ocena)}</span>
                    <span className="review-rating">{review.ocena}/5</span>
                    <span className="review-date">
                      {new Date(review.datumRecenzije).toLocaleDateString('sr-RS')}
                    </span>
                  </div>

                  {seller && (
                    <p className="review-seller">
                      <strong>Prodavac:</strong> {seller.firstName} {seller.lastName} (@{seller.username})
                    </p>
                  )}

                  {product && (
                    <p className="review-product">
                      <strong>Proizvod:</strong> {product.name} ({product.price} RSD)
                    </p>
                  )}

                  {review.komentar && (
                    <p className="review-comment">{review.komentar}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="reviews-received-section">
        <h2>Recenzije od prodavaca ({reviewsReceived.length})</h2>
        <p className="filter-note">* Prikazane su samo recenzije od prodavaca kojima ste i vi dali recenziju</p>

        {reviewsReceived.length === 0 ? (
          <p className="no-reviews">Još nemate recenzija od prodavaca kojima ste dali recenziju.</p>
        ) : (
          <div className="reviews-list">
            {reviewsReceived.map((review) => {
              const seller = sellers[review.korisnikDaoRecenziju];
              const product = products[review.proizvodId];
              return (
                <div key={review.id} className="review-card">
                  <div className="review-header">
                    <span className="review-stars">{renderStars(review.ocena)}</span>
                    <span className="review-rating">{review.ocena}/5</span>
                    <span className="review-date">
                      {new Date(review.datumRecenzije).toLocaleDateString('sr-RS')}
                    </span>
                  </div>

                  {seller && (
                    <p className="review-seller">
                      <strong>Prodavac:</strong> {seller.firstName} {seller.lastName} (@{seller.username})
                    </p>
                  )}

                  {product && (
                    <p className="review-product">
                      <strong>Proizvod:</strong> {product.name} ({product.price} RSD)
                    </p>
                  )}

                  {review.komentar && (
                    <p className="review-comment">{review.komentar}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

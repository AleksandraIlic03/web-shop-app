import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./MySellerReviewsPage.css";

export default function MySellerReviewsPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [reviewsGiven, setReviewsGiven] = useState([]);
  const [reviewsReceived, setReviewsReceived] = useState([]);
  const [buyers, setBuyers] = useState({});
  const [products, setProducts] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user || user.role !== "PRODAVAC") {
      alert("Samo prodavci mogu pristupiti ovoj stranici");
      navigate("/products");
      return;
    }
    setCurrentUser(user);
  }, [navigate]);

  const loadReviews = useCallback(async () => {
    if (!currentUser) return;

    try {
    
      const givenRes = await axios.get(`http://localhost:3000/reviews/buyer/${currentUser.id}`);
   
      const sellerReviewsToBuyers = givenRes.data.filter(r => r.tipRecenzije === 'KUPAC');
      setReviewsGiven(sellerReviewsToBuyers);

     
      const receivedRes = await axios.get(`http://localhost:3000/reviews/seller/${currentUser.id}`);
      const allReceivedReviews = receivedRes.data;

    
      const buyerIdsGivenReviews = new Set(
        sellerReviewsToBuyers.map((review) => review.korisnikDobioRecenziju)
      );

      const filteredReceivedReviews = allReceivedReviews.filter((review) =>
        buyerIdsGivenReviews.has(review.korisnikDaoRecenziju)
      );

      setReviewsReceived(filteredReceivedReviews);

     
      const buyersData = {};
      const productsData = {};

     
      for (const review of sellerReviewsToBuyers) {
        if (review.korisnikDobioRecenziju && !buyersData[review.korisnikDobioRecenziju]) {
          try {
            const buyerRes = await axios.get(`http://localhost:3000/user/${review.korisnikDobioRecenziju}`);
            buyersData[review.korisnikDobioRecenziju] = buyerRes.data;
          } catch (error) {
            console.error(`Greška pri učitavanju kupca ${review.korisnikDobioRecenziju}:`, error);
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

     
      for (const review of filteredReceivedReviews) {
        if (review.korisnikDaoRecenziju && !buyersData[review.korisnikDaoRecenziju]) {
          try {
            const buyerRes = await axios.get(`http://localhost:3000/user/${review.korisnikDaoRecenziju}`);
            buyersData[review.korisnikDaoRecenziju] = buyerRes.data;
          } catch (error) {
            console.error(`Greška pri učitavanju kupca ${review.korisnikDaoRecenziju}:`, error);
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

      setBuyers(buyersData);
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
    <div className="my-seller-reviews-page">
      <button 
        className="back-button" 
        onClick={() => navigate("/products")}
      >
        ← Nazad
      </button>

      <h1>Moje recenzije</h1>

      <div className="reviews-given-section">
        <h2>Recenzije koje sam dao kupcima ({reviewsGiven.length})</h2>

        {reviewsGiven.length === 0 ? (
          <p className="no-reviews">Još niste ostavili nijednu recenziju kupcima.</p>
        ) : (
          <div className="reviews-list">
            {reviewsGiven.map((review) => {
              const buyer = buyers[review.korisnikDobioRecenziju];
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

                  {buyer && (
                    <p className="review-buyer">
                      <strong>Kupac:</strong> {buyer.firstName} {buyer.lastName} (@{buyer.username})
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
        <h2>Recenzije od kupaca ({reviewsReceived.length})</h2>
        <p className="filter-note">* Prikazane su samo recenzije od kupaca kojima ste i vi dali recenziju</p>

        {reviewsReceived.length === 0 ? (
          <p className="no-reviews">Još nemate recenzija od kupaca kojima ste dali recenziju.</p>
        ) : (
          <div className="reviews-list">
            {reviewsReceived.map((review) => {
              const buyer = buyers[review.korisnikDaoRecenziju];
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

                  {buyer && (
                    <p className="review-buyer">
                      <strong>Kupac:</strong> {buyer.firstName} {buyer.lastName} (@{buyer.username})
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

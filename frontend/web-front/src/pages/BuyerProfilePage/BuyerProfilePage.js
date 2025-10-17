import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import "./BuyerProfilePage.css";

export default function BuyerProfilePage() {
  const { buyerId } = useParams();
  const [buyer, setBuyer] = useState(null);
  const [purchasedProducts, setPurchasedProducts] = useState([]);
  const [reviewsGiven, setReviewsGiven] = useState([]);
  const [reviewsReceived, setReviewsReceived] = useState([]);
  const [sellers, setSellers] = useState({});
  const [products, setProducts] = useState({});
  const navigate = useNavigate();
  const location = useLocation();
  const fromTab = location.state?.fromTab;

  const loadBuyerData = useCallback(async () => {
    try {
     
      const buyerRes = await axios.get(`http://localhost:3000/user/${buyerId}`);
      setBuyer(buyerRes.data);

     
   
      const allProductsRes = await axios.get("http://localhost:3000/products/debug");
      const buyerPurchases = allProductsRes.data.filter(
        (p) => String(p.buyerId) === String(buyerId) && (p.status || '').toString().trim() === "Prodato"
      );
      setPurchasedProducts(buyerPurchases);

     
      const reviewsRes = await axios.get(`http://localhost:3000/reviews/buyer/${buyerId}`);
      setReviewsGiven(reviewsRes.data);

     
      const reviewsReceivedRes = await axios.get(`http://localhost:3000/reviews/for-buyer/${buyerId}`);
      setReviewsReceived(reviewsReceivedRes.data);

     
      const sellersData = {};
      const productsData = {};

     
      for (const review of reviewsRes.data) {
      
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

    
      for (const review of reviewsReceivedRes.data) {
   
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
      console.error("Greška pri učitavanju:", error);
      alert("Greška pri učitavanju podataka o kupcu");
    }
  }, [buyerId]);

  useEffect(() => {
    loadBuyerData();
  }, [loadBuyerData]);

  const renderStars = (rating) => {
    return "⭐".repeat(rating) + "☆".repeat(5 - rating);
  };

  if (!buyer) {
    return <div className="loading">Učitavanje...</div>;
  }

  return (
    <div className="buyer-profile-page">
      <button 
        className="back-button" 
        onClick={() => {
          if (fromTab) {
            navigate('/users', { state: { activeTab: fromTab } });
          } else {
            navigate(-1);
          }
        }}
      >
        ← Nazad
      </button>

      <div className="buyer-header">
        {buyer.profileImage && (
          <img
            src={buyer.profileImage}
            alt={`${buyer.firstName} ${buyer.lastName}`}
            className="buyer-avatar"
          />
        )}
        <div className="buyer-info-header">
          <h1>{buyer.firstName} {buyer.lastName}</h1>
          <p className="buyer-username">@{buyer.username}</p>
          <p className="buyer-role">Kupac</p>
          {buyer.about && <p className="buyer-about">{buyer.about}</p>}

          <div className="buyer-rating-summary">
            {buyer.averageRating > 0 ? (
              <>
                <span className="rating-stars">{renderStars(Math.round(buyer.averageRating))}</span>
                <span className="rating-number">{buyer.averageRating.toFixed(1)}/5</span>
                <span className="review-count">({buyer.reviewCount} {buyer.reviewCount === 1 ? 'recenzija' : 'recenzija'})</span>
              </>
            ) : (
              <p>Nema recenzija</p>
            )}
          </div>
        </div>
      </div>

      <div className="purchases-section">
        <h2>Kupljeni proizvodi ({purchasedProducts.length})</h2>

        {purchasedProducts.length === 0 ? (
          <p className="no-purchases">Ovaj kupac još nije kupio nijedan proizvod.</p>
        ) : (
          <div className="purchases-grid">
            {purchasedProducts.map((product) => (
              <div
                key={product.id}
                className="purchase-card"
                onClick={() => navigate(`/details/${product.id}`)}
              >
                <div className="purchase-image-container">
                  <img
                    src={product.image && product.image.startsWith('http') 
                      ? product.image 
                      : `http://localhost:3000${product.image || ''}`}
                    alt={product.name}
                    className="purchase-image"
                    onError={(e) => {
                      e.target.src = 'http://localhost:3000/data/imagesOfProducts/default.jpg';
                    }}
                  />
                </div>
                <div className="purchase-info">
                  <h3 className="purchase-name">{product.name}</h3>
                  <p className="purchase-price">{product.price} RSD</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="reviews-given-section">
        <h2>Recenzije prodavcima ({reviewsGiven.length})</h2>

        {reviewsGiven.length === 0 ? (
          <p className="no-reviews">Ovaj kupac još nije ostavio nijednu recenziju.</p>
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
                    <span className="review-date">{new Date(review.datumRecenzije).toLocaleDateString('sr-RS')}</span>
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

        {reviewsReceived.length === 0 ? (
          <p className="no-reviews">Ovaj kupac još nema recenzija od prodavaca.</p>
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
                    <span className="review-date">{new Date(review.datumRecenzije).toLocaleDateString('sr-RS')}</span>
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

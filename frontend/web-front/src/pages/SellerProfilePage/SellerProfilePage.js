import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./SellerProfilePage.css";

export default function SellerProfilePage() {
  const { sellerId } = useParams();
  const [seller, setSeller] = useState(null);
  const [reviewsFromBuyers, setReviewsFromBuyers] = useState([]); // Recenzije od kupaca (za prikaz na profilu)
  const [buyers, setBuyers] = useState({});
  const [products, setProducts] = useState({});
  const [sellerProducts, setSellerProducts] = useState([]);
  const navigate = useNavigate();

  const loadSellerAndReviews = useCallback(async () => {
    try {
      // Učitaj podatke o prodavcu
      const sellerRes = await axios.get(`http://localhost:3000/user/${sellerId}`);
      setSeller(sellerRes.data);

      // Učitaj sve proizvode prodavca
      const allProductsRes = await axios.get("http://localhost:3000/products");
      const sellerProductsList = allProductsRes.data.filter(
        (p) => p.sellerId === sellerId && p.status === "Na prodaju"
      );
      setSellerProducts(sellerProductsList);

      // Učitaj SVE recenzije koje je prodavac dobio od kupaca (javni profil - bez filtera)
      const reviewsRes = await axios.get(`http://localhost:3000/reviews/seller/${sellerId}`);
      setReviewsFromBuyers(reviewsRes.data);

      // Učitaj podatke o svim kupcima koji su ostavili recenzije
      const buyersData = {};
      const productsData = {};
      
      for (const review of reviewsRes.data) {
        // Učitaj kupca
        if (review.korisnikDaoRecenziju && !buyersData[review.korisnikDaoRecenziju]) {
          try {
            const buyerRes = await axios.get(`http://localhost:3000/user/${review.korisnikDaoRecenziju}`);
            buyersData[review.korisnikDaoRecenziju] = buyerRes.data;
          } catch (error) {
            console.error(`Greška pri učitavanju kupca ${review.korisnikDaoRecenziju}:`, error);
          }
        }
        
        // Učitaj proizvod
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
      console.error("Greška pri učitavanju:", error);
      alert("Greška pri učitavanju podataka o prodavcu");
    }
  }, [sellerId]);

  useEffect(() => {
    loadSellerAndReviews();
  }, [loadSellerAndReviews]);

  const renderStars = (rating) => {
    return "⭐".repeat(rating) + "☆".repeat(5 - rating);
  };

  if (!seller) {
    return <div className="loading">Učitavanje...</div>;
  }

  return (
    <div className="seller-profile-page">
      <button 
        className="back-button" 
        onClick={() => navigate("/users", { state: { activeTab: "sellers" } })}
      >
        ← Nazad
      </button>

      <div className="seller-header">
        {seller.profileImage && (
          <img 
            src={seller.profileImage} 
            alt={`${seller.firstName} ${seller.lastName}`}
            className="seller-avatar"
          />
        )}
        <div className="seller-info-header">
          <h1>{seller.firstName} {seller.lastName}</h1>
          <p className="seller-username">@{seller.username}</p>
          <p className="seller-role">Prodavac</p>
          {seller.about && <p className="seller-about">{seller.about}</p>}
          
          <div className="seller-rating-summary">
            {seller.averageRating > 0 ? (
              <>
                <span className="rating-stars">{renderStars(Math.round(seller.averageRating))}</span>
                <span className="rating-number">{seller.averageRating.toFixed(1)}/5</span>
                <span className="review-count">({seller.reviewCount} {seller.reviewCount === 1 ? 'recenzija' : 'recenzija'})</span>
              </>
            ) : (
              <p>Nema recenzija</p>
            )}
          </div>
        </div>
      </div>

      <div className="products-section">
        <h2>Proizvodi na prodaju ({sellerProducts.length})</h2>
        
        {sellerProducts.length === 0 ? (
          <p className="no-products">Ovaj prodavac nema proizvoda na prodaju.</p>
        ) : (
          <div className="products-grid">
            {sellerProducts.map((product) => (
              <div
                key={product.id}
                className="product-card-profile"
                onClick={() => navigate(`/details/${product.id}`)}
              >
                <div className="product-image-container">
                  <img
                    src={
                      product.image && product.image.startsWith('http')
                        ? product.image
                        : `http://localhost:3000${product.image || ''}`
                    }
                    alt={product.name}
                    className="product-image"
                    onError={(e) => {
                      console.log('Greška pri učitavanju slike:', product.image);
                      e.target.src = 'http://localhost:3000/data/imagesOfProducts/default.jpg';
                    }}
                  />
                </div>
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-price">{product.price} RSD</p>
                  <p className="product-category">{product.category}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="reviews-section">
        <h2>Recenzije kupaca ({reviewsFromBuyers.length})</h2>
        
        {reviewsFromBuyers.length === 0 ? (
          <p className="no-reviews">Ovaj prodavac još nema recenzija.</p>
        ) : (
          <div className="reviews-list">
            {reviewsFromBuyers.map((review) => {
              const buyer = buyers[review.korisnikDaoRecenziju];
              const product = products[review.proizvodId];
              return (
                <div key={review.id} className="review-card">
                  <div className="review-header">
                    <span className="review-stars">{renderStars(review.ocena)}</span>
                    <span className="review-rating">{review.ocena}/5</span>
                    <span className="review-date">{new Date(review.datumRecenzije).toLocaleDateString('sr-RS')}</span>
                  </div>
                  
                  {product && (
                    <p className="review-product">
                      <strong>Proizvod:</strong> {product.name} ({product.price} RSD)
                    </p>
                  )}
                  
                  {review.komentar && (
                    <p className="review-comment">{review.komentar}</p>
                  )}
                  
                  <p className="review-author">
                    — {buyer ? `${buyer.firstName} ${buyer.lastName}` : `Kupac ID: ${review.korisnikDaoRecenziju}`}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

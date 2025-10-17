import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./MyReviewsPage.css";
import "../ProductsPage/ProductsPage.css";
import logoutAndRedirect from "../../utils/logout";
import ReportSellerModal from "../ReportSellerPage/ReportSellerPage.js";

const UserDropdown = ({
  username,
  handleLogout,
  navigateToProfile,
  openReportModal,
  openReportCustomerModal,
  isCustomer,
  isSeller
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="user-dropdown">
      <div className="dropdown-toggle" onClick={() => setIsOpen(!isOpen)}>
        <span className="user-name">{username}</span>
        <span className="dropdown-arrow">{isOpen ? '▲' : '▼'}</span>
      </div>
      {isOpen && (
        <div className="dropdown-menu">
          <button className="profile-button-dropdown" onClick={() => {
            setIsOpen(false);
            navigateToProfile && navigateToProfile();
          }}>
            Ažuriraj profil
          </button>

          {isCustomer && (
            <button className="report-button-dropdown" onClick={() => {
              setIsOpen(false);
              openReportModal && openReportModal();
            }}>
              Prijavi prodavca
            </button>
          )}

          {isSeller && (
            <button className="report-button-dropdown" onClick={() => {
              setIsOpen(false);
              openReportCustomerModal && openReportCustomerModal();
            }}>
              Prijavi kupca
            </button>
          )}

          <button className="logout-button-dropdown" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default function MyReviewsPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [reviewsGiven, setReviewsGiven] = useState([]);
  const [reviewsReceived, setReviewsReceived] = useState([]);
  const [sellers, setSellers] = useState({});
  const [products, setProducts] = useState({});
  const [activeTab, setActiveTab] = useState('given'); 
  const navigate = useNavigate();

  const navigateHome = () => {
    if (currentUser) {
      if (currentUser.role === 'PRODAVAC') {
        navigate('/products', { state: { sellerId: currentUser.id } });
      } else {
        navigate('/products');
      }
    } else {
      navigate('/');
    }
  };

  const handleLogout = () => {
    logoutAndRedirect(navigate);
  };

  const navigateToProfile = () => {
    navigate('/profile');
  };

  const openReportModal = () => {
    setIsReportSellerModalOpen(true);
  };

  const openReportCustomerModal = () => {
    navigate('/products', { state: { openReportCustomerModal: true } });
  };

  const [isReportSellerModalOpen, setIsReportSellerModalOpen] = useState(false);
  const [sellersForReport, setSellersForReport] = useState([]);

  const closeReportSellerModal = () => setIsReportSellerModalOpen(false);

  useEffect(() => {
    const fetchSellers = async () => {
      if (!currentUser || currentUser.role !== 'KUPAC' || !isReportSellerModalOpen) return;
      try {
        const res = await fetch(`http://localhost:3000/api/sellers-for-report/${currentUser.id}`, { headers: { 'Content-Type': 'application/json' } });
        if (res.ok) {
          const data = await res.json();
          setSellersForReport(data);
        } else {
          setSellersForReport([]);
        }
      } catch (e) {
        console.error(e);
        setSellersForReport([]);
      }
    };

    fetchSellers();
  }, [currentUser, isReportSellerModalOpen]);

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
    <div className="my-reviews-page" style={{ padding: '90px 20px 20px' }}>
      <header className="products-header">
        <div className="header-left">
          <span className="logo-text">WebShop</span>

          <button className="nav-button home-button" onClick={navigateHome}>
            Home
          </button>

          <button className="nav-button users-button" onClick={() => navigate("/users")}>Users</button>

          {currentUser && currentUser.role === "PRODAVAC" && (
            <>
              <button className="nav-button offers-button" onClick={() => navigate("/offers")}>Offers</button>
              <button className="nav-button orders-nav-button" onClick={() => navigate("/orders") }>Requests</button>
              <button className="nav-button sold-button" onClick={() => navigate("/sold-products")}>Sold</button>
            </>
          )}

          {currentUser && (
            currentUser.role === "KUPAC" ? (
              <button className="nav-button my-reviews-button" onClick={() => navigate("/my-reviews")}>My Reviews</button>
            ) : currentUser.role === "PRODAVAC" ? (
              <button className="nav-button my-reviews-button" onClick={() => navigate("/my-seller-reviews")}>My Reviews</button>
            ) : null
          )}
        </div>

        <div className="header-right">
          {currentUser && currentUser.role === "KUPAC" && (
            <button className="nav-button cart-button" onClick={() => navigate("/purchases")}>🛒</button>
          )}

          {currentUser && (
            <UserDropdown
              username={currentUser.username}
              handleLogout={handleLogout}
              navigateToProfile={navigateToProfile}
              openReportModal={openReportModal}
              openReportCustomerModal={openReportCustomerModal}
              isCustomer={currentUser.role === 'KUPAC'}
              isSeller={currentUser.role === 'PRODAVAC'}
            />
          )}
        </div>
      </header>

      {currentUser && currentUser.role === 'KUPAC' && (
        <ReportSellerModal
          isOpen={isReportSellerModalOpen}
          onClose={closeReportSellerModal}
          sellers={sellersForReport}
          reportType={'seller'}
        />
      )}

      <h1>Moje recenzije</h1>

      <div className="reviews-tabs">
        <button className={`reviews-tab ${activeTab === 'given' ? 'active' : ''}`} onClick={() => setActiveTab('given')}>
          Recenzije koje sam dao prodavcima
        </button>
        <button className={`reviews-tab ${activeTab === 'received' ? 'active' : ''}`} onClick={() => setActiveTab('received')}>
          Recenzije od prodavaca
        </button>
      </div>

      {activeTab === 'given' && (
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
      )}

      {activeTab === 'received' && (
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
      )}
    </div>
  );
}

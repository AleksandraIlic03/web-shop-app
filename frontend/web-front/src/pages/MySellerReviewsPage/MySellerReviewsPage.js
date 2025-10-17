import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./MySellerReviewsPage.css";
import "../ProductsPage/ProductsPage.css";
import logoutAndRedirect from "../../utils/logout";
import ReportCustomerModal from "../ReportCustomerPage/ReportCustomerPage";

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
        <span className="dropdown-arrow">{isOpen ? "▲" : "▼"}</span>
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

export default function MySellerReviewsPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [reviewsGiven, setReviewsGiven] = useState([]);
  const [reviewsReceived, setReviewsReceived] = useState([]);
  const [buyers, setBuyers] = useState({});
  const [products, setProducts] = useState({});
  const [activeTab, setActiveTab] = useState('given'); // 'given' or 'received'
  const navigate = useNavigate();

  const navigateToProfile = () => {
    // unified profile route for both buyers and sellers
    navigate('/profile');
  };

  const openReportModal = () => {
    // navigate to products and request opening the seller-report modal
    navigate('/products', { state: { openReportModal: true } });
  };

  // open customer report modal locally on this page
  const [isReportCustomerModalOpen, setIsReportCustomerModalOpen] = useState(false);
  const [buyersForReport, setBuyersForReport] = useState([]);

  const openReportCustomerModal = () => setIsReportCustomerModalOpen(true);
  const closeReportCustomerModal = () => setIsReportCustomerModalOpen(false);

  useEffect(() => {
    const fetchBuyers = async () => {
      if (!currentUser || currentUser.role !== 'PRODAVAC' || !isReportCustomerModalOpen) return;
  // fetching buyers for modal
      try {
        const res = await fetch(`http://localhost:3000/api/buyers-for-report/${currentUser.id}`, { headers: { 'Content-Type': 'application/json' } });
        if (res.ok) {
          const data = await res.json();
          setBuyersForReport(data);
        } else {
          setBuyersForReport([]);
        }
      } catch (e) {
        console.error('Error fetching buyers for report:', e);
        setBuyersForReport([]);
      } finally {
        // finished fetching
      }
    };

    fetchBuyers();
  }, [currentUser, isReportCustomerModalOpen]);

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
    <div className="my-seller-reviews-page" style={{ padding: '90px 20px 20px' }}>
      <header className="products-header">
        <div className="header-left">
          <span className="logo-text">WebShop</span>

          <button className="nav-button home-button" onClick={() => navigate("/products")}>
            Home
          </button>

          <button className="nav-button users-button" onClick={() => navigate("/users")}>
            Users
          </button>

          {currentUser && currentUser.role === "PRODAVAC" && (
            <>
              <button className="nav-button offers-button" onClick={() => navigate("/offers")}>
                Offers
              </button>

              <button className="nav-button orders-nav-button" onClick={() => navigate("/orders") }>
               Requests
              </button>

              <button className="nav-button sold-button" onClick={() => navigate("/sold-products")}>
                Sold
              </button>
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
            <button className="nav-button cart-button" onClick={() => navigate("/purchases")}>
              🛒
            </button>
          )}

          {currentUser && (
            <UserDropdown
              username={currentUser.username}
              handleLogout={() => logoutAndRedirect(navigate)}
              navigateToProfile={navigateToProfile}
              openReportModal={openReportModal}
              openReportCustomerModal={openReportCustomerModal}
              isCustomer={currentUser.role === 'KUPAC'}
              isSeller={currentUser.role === 'PRODAVAC'}
            />
          )}
        </div>
      </header>

        {currentUser && currentUser.role === 'PRODAVAC' && (
          <ReportCustomerModal
            isOpen={isReportCustomerModalOpen}
            onClose={closeReportCustomerModal}
            buyers={buyersForReport}
          />
        )}

      <h1>Moje recenzije</h1>

      <div className="reviews-tabs">
        <button className={`reviews-tab ${activeTab === 'given' ? 'active' : ''}`} onClick={() => setActiveTab('given')}>
          Recenzije koje sam dao kupcima
        </button>
        <button className={`reviews-tab ${activeTab === 'received' ? 'active' : ''}`} onClick={() => setActiveTab('received')}>
          Recenzije od kupaca
        </button>
      </div>

      {activeTab === 'given' && (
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
      )}

      {activeTab === 'received' && (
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
      )}
    </div>
  );
}

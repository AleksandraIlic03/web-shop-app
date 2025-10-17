import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./SoldProductsPage.css";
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

export default function SoldProductsPage() {
  const [soldProducts, setSoldProducts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [buyers, setBuyers] = useState({});
  const [reviewsGiven, setReviewsGiven] = useState([]);
  const navigate = useNavigate();

  const navigateToProfile = () => {
    navigate('/profile');
  };

  const openReportModal = () => {
    navigate('/products', { state: { openReportModal: true } });
  };

  // Open the "Prijavi kupca" modal on this page instead of navigating away
  const openReportCustomerModal = () => {
    setIsReportCustomerModalOpen(true);
  };

  const [isReportCustomerModalOpen, setIsReportCustomerModalOpen] = useState(false);
  const [buyersForReport, setBuyersForReport] = useState([]);
  

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(user);
  }, []);


  useEffect(() => {
    if (!currentUser) return;

    const loadSoldProducts = async () => {
      try {
        const url = `http://localhost:3000/products/seller/${currentUser.id}/sold?includeDeleted=true`;
        const productsRes = await axios.get(url);

        const sold = productsRes.data.map((p) => ({
          ...p,
          status: p.status ? String(p.status).trim() : "",
          sellerId: p.sellerId != null ? String(p.sellerId) : p.sellerId,
          buyerId: p.buyerId != null ? String(p.buyerId) : p.buyerId,
        }));

        setSoldProducts(sold);

        const reviewsRes = await axios.get(`http://localhost:3000/reviews/buyer/${currentUser.id}`);
        setReviewsGiven(reviewsRes.data || []);

        const buyersData = {};
        for (const product of sold) {
          const effectiveBuyerId = product.buyerId || product.currentBidder;
          if (effectiveBuyerId && !buyersData[effectiveBuyerId]) {
            try {
              const buyerRes = await axios.get(`http://localhost:3000/user/${effectiveBuyerId}`);
              buyersData[effectiveBuyerId] = buyerRes.data;
            } catch (error) {
              console.error(`Error loading buyer ${effectiveBuyerId}:`, error);
            }
          }
        }
        setBuyers(buyersData);
      } catch (error) {
        console.error("Error loading sold products:", error);
      }
    };

    loadSoldProducts();
  }, [currentUser]);

  const hasReviewedBuyer = (productId) => {
    return reviewsGiven.some((review) => review.proizvodId === productId);
  };

  const handleRateBuyer = (product) => {
    const effectiveBuyerId = product.buyerId || product.currentBidder;
    if (!effectiveBuyerId) {
      alert('Kupac nije dostupan za ocenjivanje.');
      return;
    }
    navigate(`/rate-buyer/${product.id}/${effectiveBuyerId}`);
  };
  const closeReportCustomerModal = () => setIsReportCustomerModalOpen(false);

  useEffect(() => {
    const fetchBuyers = async () => {
      if (!currentUser || currentUser.role !== 'PRODAVAC' || !isReportCustomerModalOpen) return;
      try {
        const res = await fetch(`http://localhost:3000/api/buyers-for-report/${currentUser.id}`, { headers: { 'Content-Type': 'application/json' } });
        if (res.ok) {
          const data = await res.json();
          setBuyersForReport(data);
        } else {
          setBuyersForReport([]);
        }
      } catch (e) {
        console.error(e);
        setBuyersForReport([]);
      } finally {
      }
    };

    fetchBuyers();
  }, [currentUser, isReportCustomerModalOpen]);

  return (
    <div className="sold-products-page">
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

      <div className="page-header">
        <h1>Prodati proizvodi</h1>
        <p>Proizvodi koje ste prodali i možete oceniti kupce</p>
      </div>

      <div className="controls-row" style={{ display: 'flex', gap: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 20 }}>
      </div>

  {soldProducts.filter((product) => !hasReviewedBuyer(product.id)).length === 0 ? (
        <p className="no-products">
          {soldProducts.length === 0 
            ? "Nemate prodatih proizvoda." 
            : "Sve kupce ste već ocenili!"}
        </p>
      ) : (
        <div className="products-grid">
            {soldProducts
            .filter((product) => !hasReviewedBuyer(product.id))
            .map((product) => {
              const effectiveBuyerId = product.buyerId || product.currentBidder;
              const buyer = effectiveBuyerId ? buyers[effectiveBuyerId] : null;
              const isDeleted = !!product.deleted;

              return (
                <div key={product.id} className={`product-card ${isDeleted ? 'deleted-card' : ''}`}>
                  <div className="product-image-container">
                    <img
                      src={
                        product.image && product.image.startsWith("http")
                          ? product.image
                          : `http://localhost:3000${product.image || ""}`
                      }
                      alt={product.name}
                      className="product-image"
                      onError={(e) => {
                        e.target.src = "http://localhost:3000/data/imagesOfProducts/default.jpg";
                      }}
                    />
                  </div>

                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p className="price">{product.price} RSD</p>

                    {buyer && (
                      <div className="buyer-info">
                        <p className="buyer-label">Kupac:</p>
                        <p className="buyer-name">
                          {buyer.firstName} {buyer.lastName}
                        </p>
                        <p className="buyer-username">@{buyer.username}</p>
                      </div>
                    )}

                    <button
                      className="rate-button"
                      onClick={() => handleRateBuyer(product)}
                    >
                      Oceni kupca
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {currentUser && currentUser.role === 'PRODAVAC' && (
        <ReportCustomerModal
          isOpen={isReportCustomerModalOpen}
          onClose={closeReportCustomerModal}
          buyers={buyersForReport}
        />
      )}
    </div>
  );
}

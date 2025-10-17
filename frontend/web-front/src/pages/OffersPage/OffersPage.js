
import React, { useEffect, useReducer, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import ProductContainer from "./components/OffersContainer.js";
import { productActions, productsReducer } from "../ProductsPage/productsReducer.js";
import { useProductsList } from "../../hooks/useProductsList";
import "./OffersPage.css";
import logoutAndRedirect from "../../utils/logout";
import ReportCustomerModal from "../ReportCustomerPage/ReportCustomerPage.js";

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

export default function OffersPage() {
  const [products, dispatch] = useReducer(productsReducer, []);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();
  const productsList = useProductsList();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(user);
  }, []);

  // stable callbacks for opening report modals so useEffect can list them as deps
  const openReportModal = useCallback(() => {
    navigate('/products', { state: { openReportModal: true } });
  }, [navigate]);

  // open customer-report modal locally on this page
  const [isReportCustomerModalOpen, setIsReportCustomerModalOpen] = useState(false);
  const [buyersForReport, setBuyersForReport] = useState([]);

  const openReportCustomerModal = useCallback(() => {
    setIsReportCustomerModalOpen(true);
  }, []);

  const closeReportCustomerModal = useCallback(() => {
    setIsReportCustomerModalOpen(false);
  }, []);

  useEffect(() => {
    const fetchBuyers = async () => {
      if (!currentUser || currentUser.role !== 'PRODAVAC' || !isReportCustomerModalOpen) return;
  // fetching buyers for modal
      try {
        const res = await fetch(`http://localhost:3000/api/buyers-for-report/${currentUser.id}`, {
          headers: { 'Content-Type': 'application/json' }
        });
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

  const location = useLocation();
  useEffect(() => {
    if (location && location.state) {
      if (location.state.openReportModal) {
        openReportModal();
      }
      if (location.state.openReportCustomerModal) {
        openReportCustomerModal();
      }
    }
  }, [location, openReportModal, openReportCustomerModal]);

  const navigateToProfile = () => {
    navigate('/profile');
  };


 
  useEffect(() => {
    if (productsList && productsList.length > 0) {
      const auctionProducts = productsList.filter(
        (p) => p.saleType === "AUKCIJA" && p.offers && p.offers.length > 0 && p.isAuctionActive === true
      );
      dispatch({ type: productActions.SET, payload: auctionProducts });
    }
  }, [productsList]);

  const handleLogout = () => {
    logoutAndRedirect(navigate);
  };

  return (
    <div id="offers-page">
      <header className="products-header">
        <div className="header-left">
          <span className="logo-text">WebShop</span> 
          
          <button className="nav-button home-button" onClick={() => navigate("/products")}>
            Home
          </button>

          <button
            className="nav-button users-button"
            onClick={() => navigate("/users")}
          >
            Users
          </button>

          {currentUser && currentUser.role === "PRODAVAC" && (
            <>
              <button
                className="nav-button offers-button"
                onClick={() => navigate("/offers")}
              >
                Offers
              </button>

              <button className="nav-button orders-nav-button" onClick={() => navigate("/orders") }>
                Requests
              </button>

              <button
                className="nav-button sold-button"
                onClick={() => navigate("/sold-products")}
              >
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
            <button
              className="nav-button cart-button"
              onClick={() => navigate("/purchases")}
            >
              🛒
            </button>
          )}

          {currentUser && (
            <UserDropdown
              username={currentUser.username}
              handleLogout={handleLogout}
              navigateToProfile={navigateToProfile}
              openReportModal={openReportModal}
              openReportCustomerModal={openReportCustomerModal}
              isCustomer={currentUser.role === "KUPAC"}
              isSeller={currentUser.role === "PRODAVAC"}
            />
          )}
        </div>
      </header>

      <div id="products">
        <div>
          <h3>Aukcije</h3>
          <ProductContainer products={products} />
        </div>
      </div>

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

import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import "./UsersListPage.css";
import "../ProductsPage/ProductsPage.css";
import logoutAndRedirect from "../../utils/logout";
import ReportSellerModal from "../ReportSellerPage/ReportSellerPage.js";
import ReportCustomerModal from "../ReportCustomerPage/ReportCustomerPage";


const UserDropdown = ({
  username,
  handleLogout,
  navigateToProfile,
  openReportModal,
  openReportCustomerModal,
  navigateToMyProducts,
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
            navigateToProfile();
          }}>
            Ažuriraj profil
          </button>

          {isCustomer && (
            <button className="report-button-dropdown" onClick={() => {
              setIsOpen(false);
              openReportModal();
            }}>
              Prijavi prodavca
            </button>
          )}

          {isSeller && (
            <>
             

            <button className="report-button-dropdown" onClick={() => {
              setIsOpen(false);
              openReportCustomerModal();
            }}>
              Prijavi kupca
            </button>
            </>
          )}

          <button className="logout-button-dropdown" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default function UsersListPage() {
  const location = useLocation();
  const openedFromProductsHeader = location.state?.from === 'productsHeader';
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState(location.state?.activeTab || "buyers"); 
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    setCurrentUser(user);

    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
    
      const response = await axios.get("http://localhost:3000/user");
     
      
     
      if (Array.isArray(response.data)) {
       
        setUsers(response.data);
      } else {
        console.error("Response is not an array:", response.data);
        setUsers([]);
      }
    } catch (error) {
      console.error("Greška pri učitavanju korisnika:", error);
      console.error("Error details:", error.response?.data || error.message);
      alert("Greška pri učitavanju liste korisnika: " + (error.response?.data?.message || error.message));
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = Array.isArray(users) ? users.filter((user) => {
    const matchesRole = activeTab === "buyers" 
      ? user.role === "KUPAC" 
      : user.role === "PRODAVAC";
    
    const matchesSearch = searchTerm === "" || 
      (user.firstName && user.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.lastName && user.lastName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.username && user.username.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesRole && matchesSearch;
  }) : [];

 

  const handleViewProfile = (userId, role) => {
    if (role === "PRODAVAC") {
      navigate(`/seller-profile/${userId}`, { state: { fromTab: "sellers" } });
    } else {
      navigate(`/buyer-profile/${userId}`, { state: { fromTab: "buyers" } });
    }
  };

  const handleLogout = () => {
    logoutAndRedirect(navigate);
  };

  const navigateToProfile = () => {
  
    navigate('/profile');
  };

 
  const [isReportSellerModalOpen, setIsReportSellerModalOpen] = useState(false);
  const [sellersForReport, setSellersForReport] = useState([]);

  const openReportModal = () => {
    setIsReportSellerModalOpen(true);
  };

  const closeReportSellerModal = () => setIsReportSellerModalOpen(false);

  const openReportCustomerModal = () => {
    setIsReportCustomerModalOpen(true);
  };

  const [isReportCustomerModalOpen, setIsReportCustomerModalOpen] = useState(false);
  const [buyersForReport, setBuyersForReport] = useState([]);
  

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
      }
    };

    fetchBuyers();
  }, [currentUser, isReportCustomerModalOpen]);

 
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

  const navigateToMyProducts = () => {
    if (currentUser && currentUser.role === 'PRODAVAC') {
    
      navigate('/products', { state: { sellerId: currentUser.id } });
    } else {
      navigate('/products');
    }
  };

  const navigateHome = () => {
    if (currentUser) {
      if (currentUser.role === 'PRODAVAC') {
        navigate('/products', { state: { sellerId: currentUser.id } });
      } else {
        navigate('/products');
      }
    } else {
     
      navigate('/products');
    }
  };

  const renderStars = (rating) => {
    return "⭐".repeat(Math.round(rating)) + "☆".repeat(5 - Math.round(rating));
  };

  if (loading) {
    return (
      <div className="users-list-page">
        <div className="loading">Učitavanje korisnika...</div>
      </div>
    );
  }

  return (
    <div className="users-list-page">
      <header className="products-header">
        <div className="header-left">
          <span className="logo-text">WebShop</span>

          <button
            className="nav-button home-button"
            onClick={navigateHome}
          >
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
              <button
                className="nav-button orders-nav-button"
                onClick={() => navigate("/orders")}
              >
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
              <button
                className="nav-button my-reviews-button"
                onClick={() => navigate("/my-reviews")}
              >
                My Reviews
              </button>
            ) : currentUser.role === "PRODAVAC" ? (
              <button
                className="nav-button my-reviews-button"
                onClick={() => navigate("/my-seller-reviews")}
              >
                My Reviews
              </button>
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
              navigateToMyProducts={navigateToMyProducts}
              isCustomer={currentUser.role === "KUPAC"}
              isSeller={currentUser.role === "PRODAVAC"}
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

        {currentUser && currentUser.role === 'PRODAVAC' && (
          <ReportCustomerModal
            isOpen={isReportCustomerModalOpen}
            onClose={closeReportCustomerModal}
            buyers={buyersForReport}
          />
        )}

      <nav className="category-navigation" style={{ display: 'none' }} />

      {!currentUser && !openedFromProductsHeader && (
        <button className="back-button" onClick={() => navigate("/products") }>
          ← Nazad
        </button>
      )}

      <div className="page-header">
        <h1>Profili korisnika</h1>
        <p className="page-description">Pregledajte profile kupaca i prodavaca</p>
      </div>

      <div className="tabs-container">
        <button
          className={`tab-button ${activeTab === "buyers" ? "active" : ""}`}
          onClick={() => setActiveTab("buyers")}
        >
          Kupci ({Array.isArray(users) ? users.filter(u => u.role === "KUPAC").length : 0})
        </button>
        <button
          className={`tab-button ${activeTab === "sellers" ? "active" : ""}`}
          onClick={() => setActiveTab("sellers")}
        >
          Prodavci ({Array.isArray(users) ? users.filter(u => u.role === "PRODAVAC").length : 0})
        </button>
      </div>

      <div className="search-section">
        <input
          type="text"
          className="search-input"
          placeholder={`Pretraži ${activeTab === "buyers" ? "kupce" : "prodavce"} po imenu...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <span className="search-icon">🔍</span>
      </div>

      <div className="users-grid">
        {filteredUsers.length === 0 ? (
          <p className="no-users">
            {searchTerm 
              ? "Nema rezultata pretrage" 
              : `Nema ${activeTab === "buyers" ? "kupaca" : "prodavaca"}`}
          </p>
        ) : (
          filteredUsers.map((user) => (
            <div key={user.id} className="user-card">
              <div className="user-card-header">
                {user.profileImage && (
                  <img
                    src={user.profileImage}
                    alt={`${user.firstName} ${user.lastName}`}
                    className="user-avatar"
                  />
                )}
                {!user.profileImage && (
                  <div className="user-avatar-placeholder">
                    {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                  </div>
                )}
              </div>
              
              <div className="user-card-body">
                <h3 className="user-name">
                  {user.firstName} {user.lastName}
                </h3>
                <p className="user-username">@{user.username}</p>
                
                {user.about && (
                  <p className="user-about">
                    {user.about.length > 80 
                      ? user.about.substring(0, 80) + "..." 
                      : user.about}
                  </p>
                )}

                <div className="user-rating">
                  {user.averageRating > 0 ? (
                    <>
                      <span className="rating-stars">
                        {renderStars(user.averageRating)}
                      </span>
                      <span className="rating-number">
                        {user.averageRating.toFixed(1)}/5
                      </span>
                      <span className="review-count">
                        ({user.reviewCount})
                      </span>
                    </>
                  ) : (
                    <span className="no-rating">Nema ocena</span>
                  )}
                </div>
              </div>

              <div className="user-card-footer">
                <button
                  className="view-profile-button"
                  onClick={() => handleViewProfile(user.id, user.role)}
                >
                  Pogledaj profil
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

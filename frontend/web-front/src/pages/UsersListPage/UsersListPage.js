import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import "./UsersListPage.css";

export default function UsersListPage() {
  const location = useLocation();
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState(location.state?.activeTab || "buyers"); 
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
   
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
      <button className="back-button" onClick={() => navigate("/products")}>
        ← Nazad
      </button>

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

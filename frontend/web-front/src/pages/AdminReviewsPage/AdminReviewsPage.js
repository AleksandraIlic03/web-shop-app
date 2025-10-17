import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminReviewsPage.css";
import logoutAndRedirect from "../../utils/logout";

const UserDropdown = ({ username, handleLogout }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="user-dropdown">
      <div className="dropdown-toggle" onClick={() => setIsOpen(!isOpen)}>
        <span className="user-name">{username}</span>
        <span className="dropdown-arrow">{isOpen ? '▲' : '▼'}</span>
      </div>
    
      {isOpen && (
        <div className="dropdown-menu">
          <button className="logout-button-dropdown" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [filteredReviews, setFilteredReviews] = useState([]);
  const [reviewSearchTerm, setReviewSearchTerm] = useState("");
  const [editingReview, setEditingReview] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [filterType, setFilterType] = useState("SVE");
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    
    if (!user || user.role !== "ADMINISTRATOR") {
      alert("Samo administrator može pristupiti ovoj stranici");
      navigate("/products");
      return;
    }

    setCurrentUser(user);
    loadUsers();
    loadReviews();
  }, [navigate]);

  const loadUsers = async () => {
    try {
      const response = await axios.get("http://localhost:3000/user");
      setUsers(response.data);
    } catch (error) {
      console.error("Greška pri učitavanju korisnika:", error);
    }
  };

  const loadReviews = async () => {
    try {
      const response = await axios.get("http://localhost:3000/reviews");
      setReviews(response.data);
      setFilteredReviews(response.data);
    } catch (error) {
      console.error("Greška pri učitavanju recenzija:", error);
      alert("Greška pri učitavanju recenzija");
    }
  };

  useEffect(() => {
    let filtered = reviews;

  
    if (filterType === "PRODAVAC") {
      filtered = filtered.filter(review => review.tipRecenzije === "PRODAVAC");
    } else if (filterType === "KUPAC") {
      filtered = filtered.filter(review => review.tipRecenzije === "KUPAC");
    }

   
    if (reviewSearchTerm) {
      filtered = filtered.filter(review => {
        const user = users.find(u => u.id === review.korisnikDobioRecenziju);
        const username = user ? user.username : `ID: ${review.korisnikDobioRecenziju}`;
        return username.toLowerCase().includes(reviewSearchTerm.toLowerCase());
      });
    }

    setFilteredReviews(filtered);
  }, [reviewSearchTerm, reviews, filterType, users]);

  const handleEditReview = (review) => {
    setEditingReview({
      id: review.id,
      ocena: review.ocena,
      komentar: review.komentar
    });
  };

  const handleSaveReview = async () => {
    if (!editingReview) return;

    if (editingReview.ocena < 1 || editingReview.ocena > 5) {
      alert("Ocena mora biti između 1 i 5!");
      return;
    }

    if (!editingReview.komentar || editingReview.komentar.trim() === "") {
      alert("Komentar ne može biti prazan!");
      return;
    }

    try {
      await axios.put(`http://localhost:3000/reviews/${editingReview.id}`, {
        ocena: editingReview.ocena,
        komentar: editingReview.komentar
      });

      alert("Recenzija je uspešno ažurirana!");
      setEditingReview(null);
      loadReviews();
    } catch (error) {
      console.error("Greška pri ažuriranju recenzije:", error);
      alert("Greška pri ažuriranju recenzije");
    }
  };

  const handleCancelEdit = () => {
    setEditingReview(null);
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Da li ste sigurni da želite da obrišete ovu recenziju?")) {
      return;
    }

    try {
      await axios.delete(`http://localhost:3000/reviews/${reviewId}`);
      alert("Recenzija je uspešno obrisana!");
      loadReviews();
    } catch (error) {
      console.error("Greška pri brisanju recenzije:", error);
      alert("Greška pri brisanju recenzije");
    }
  };

  const handleLogout = () => {
    logoutAndRedirect(navigate);
  };

  const getUsernameById = (userId) => {
    const user = users.find(u => u.id === userId);
    return user ? user.username : `ID: ${userId}`;
  };

  const renderStars = (rating) => {
    return "⭐".repeat(Math.round(rating));
  };

  return (
    <div className="admin-reviews-page">
      <header className="admin-header">
        <div className="header-left">
          <span className="logo-text">WebShop</span>
          
          <button
            className="nav-button"
            onClick={() => navigate("/admin/dashboard")}
          >
            Users
          </button>

          <button
            className="nav-button"
            onClick={() => navigate("/admin/reviews")}
          >
            Reviews
          </button>
          
          <button
            className="nav-button"
            onClick={() => navigate("/admin/reports")}
          >
            Reports
          </button>


          <button
            className="nav-button"
            onClick={() => navigate("/admin/suspicious")}
          >
            Suspicious Users
          </button>
        </div>

        <div className="header-right">
          {currentUser && (
            <UserDropdown
              username={currentUser.username}
              handleLogout={handleLogout}
            />
          )}
        </div>
      </header>

      <div className="admin-content">
        <h1 className="admin-title">Upravljanje recenzijama</h1>

        <div className="reviews-controls">
          <div className="filter-buttons">
            <button
              className={`filter-btn ${filterType === "SVE" ? "active" : ""}`}
              onClick={() => setFilterType("SVE")}
            >
              Sve recenzije
            </button>
            <button
              className={`filter-btn ${filterType === "PRODAVAC" ? "active" : ""}`}
              onClick={() => setFilterType("PRODAVAC")}
            >
              Prodavci
            </button>
            <button
              className={`filter-btn ${filterType === "KUPAC" ? "active" : ""}`}
              onClick={() => setFilterType("KUPAC")}
            >
              Kupci
            </button>
          </div>
          
          <input
            type="text"
            className="search-input"
            placeholder="Pretraži po imenu korisnika..."
            value={reviewSearchTerm}
            onChange={(e) => setReviewSearchTerm(e.target.value)}
          />
        </div>

        <div className="reviews-stats">
          <div className="stat-card">
            <h3>Ukupno recenzija</h3>
            <p className="stat-number">{reviews.length}</p>
          </div>
          <div className="stat-card">
            <h3>Recenzije prodavaca</h3>
            <p className="stat-number">{reviews.filter(r => r.tipRecenzije === "PRODAVAC").length}</p>
          </div>
          <div className="stat-card">
            <h3>Recenzije kupaca</h3>
            <p className="stat-number">{reviews.filter(r => r.tipRecenzije === "KUPAC").length}</p>
          </div>
        </div>

        <div className="reviews-container">
          <h2>Sve recenzije ({filteredReviews.length})</h2>
          
          {filteredReviews.length === 0 ? (
            <p className="no-data">Nema recenzija za prikaz</p>
          ) : (
            <div className="reviews-grid">
              {filteredReviews.map((review) => (
                <div key={review.id} className="review-card">
                  <div className="review-header">
                    <div className="review-user-info">
                      <div className="user-avatar">
                        {getUsernameById(review.korisnikDobioRecenziju).charAt(0).toUpperCase()}
                      </div>
                      <div className="user-details">
                        <h3 className="username">{getUsernameById(review.korisnikDobioRecenziju)}</h3>
                        <span className={`type-badge ${review.tipRecenzije?.toLowerCase()}`}>
                          {review.tipRecenzije}
                        </span>
                      </div>
                    </div>
                    <div className="review-date">
                      {new Date(review.datumRecenzije).toLocaleDateString('sr-RS')}
                    </div>
                  </div>

                  <div className="review-rating">
                    <span className="rating-label">Ocena:</span>
                    {editingReview?.id === review.id ? (
                      <input
                        type="number"
                        min="1"
                        max="5"
                        className="edit-input-rating"
                        value={editingReview.ocena}
                        onChange={(e) => setEditingReview({
                          ...editingReview,
                          ocena: parseInt(e.target.value) || 1
                        })}
                      />
                    ) : (
                      <span className="review-stars">
                        {renderStars(review.ocena)} <span className="rating-number">({review.ocena}/5)</span>
                      </span>
                    )}
                  </div>

                  <div className="review-comment-section">
                    <span className="comment-label">Komentar:</span>
                    {editingReview?.id === review.id ? (
                      <textarea
                        className="edit-textarea"
                        value={editingReview.komentar}
                        onChange={(e) => setEditingReview({
                          ...editingReview,
                          komentar: e.target.value
                        })}
                        rows="4"
                        placeholder="Unesite komentar..."
                      />
                    ) : (
                      <p className="review-comment-text">
                        {review.komentar || "(Bez komentara)"}
                      </p>
                    )}
                  </div>

                  <div className="review-actions">
                    {editingReview?.id === review.id ? (
                      <>
                        <button className="save-btn" onClick={handleSaveReview}>
                          ✓ Sačuvaj
                        </button>
                        <button className="cancel-btn" onClick={handleCancelEdit}>
                          ✕ Otkaži
                        </button>
                      </>
                    ) : (
                      <>
                        <button 
                          className="edit-btn"
                          onClick={() => handleEditReview(review)}
                        >
                          ✏️ Izmeni
                        </button>
                        <button 
                          className="delete-btn"
                          onClick={() => handleDeleteReview(review.id)}
                        >
                          🗑️ Obriši
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

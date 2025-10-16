import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminReviewsPage.css";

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

    if (reviewSearchTerm) {
      filtered = filtered.filter(review => 
        review.komentar?.toLowerCase().includes(reviewSearchTerm.toLowerCase()) ||
        review.id?.toString().includes(reviewSearchTerm)
      );
    }

    setFilteredReviews(filtered);
  }, [reviewSearchTerm, reviews]);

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
    localStorage.removeItem("currentUser");
    navigate("/");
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
            onClick={() => navigate("/admin")}
          >
            Korisnici
          </button>

          <button
            className="nav-button"
          >
            Recenzije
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
          <input
            type="text"
            className="search-input"
            placeholder="Pretraži recenzije po komentaru ili ID-u..."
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

        <div className="reviews-table-container">
          <h2>Sve recenzije ({filteredReviews.length})</h2>
          
          {filteredReviews.length === 0 ? (
            <p className="no-data">Nema recenzija za prikaz</p>
          ) : (
            <table className="reviews-table">
              <thead>
                <tr>
                  <th>Korisničko ime</th>
                  <th>Ocena</th>
                  <th>Komentar</th>
                  <th>Tip</th>
                  <th>Datum</th>
                  <th>Akcije</th>
                </tr>
              </thead>
              <tbody>
                {filteredReviews.map((review) => (
                  <tr key={review.id}>
                    <td>
                      <strong>{getUsernameById(review.korisnikDobioRecenziju)}</strong>
                    </td>
                    <td>
                      {editingReview?.id === review.id ? (
                        <input
                          type="number"
                          min="1"
                          max="5"
                          className="edit-input-small"
                          value={editingReview.ocena}
                          onChange={(e) => setEditingReview({
                            ...editingReview,
                            ocena: parseInt(e.target.value) || 1
                          })}
                        />
                      ) : (
                        <span className="review-stars">
                          {renderStars(review.ocena)} ({review.ocena}/5)
                        </span>
                      )}
                    </td>
                    <td>
                      {editingReview?.id === review.id ? (
                        <textarea
                          className="edit-textarea"
                          value={editingReview.komentar}
                          onChange={(e) => setEditingReview({
                            ...editingReview,
                            komentar: e.target.value
                          })}
                          rows="2"
                        />
                      ) : (
                        <span className="review-comment">
                          {review.komentar || "(Bez komentara)"}
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`type-badge ${review.tipRecenzije?.toLowerCase()}`}>
                        {review.tipRecenzije}
                      </span>
                    </td>
                    <td>{new Date(review.datumRecenzije).toLocaleDateString('sr-RS')}</td>
                    <td>
                      {editingReview?.id === review.id ? (
                        <div className="edit-actions">
                          <button className="save-btn" onClick={handleSaveReview}>
                            Sačuvaj
                          </button>
                          <button className="cancel-btn" onClick={handleCancelEdit}>
                            Otkaži
                          </button>
                        </div>
                      ) : (
                        <div className="review-actions">
                          <button 
                            className="edit-btn"
                            onClick={() => handleEditReview(review)}
                          >
                            Izmeni
                          </button>
                          <button 
                            className="delete-btn"
                            onClick={() => handleDeleteReview(review.id)}
                          >
                            Obriši
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

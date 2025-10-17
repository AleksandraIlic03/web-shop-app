import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminDashboard.css";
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

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [filterRole, setFilterRole] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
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
  }, [navigate]);

  const loadUsers = async () => {
    try {
      const response = await axios.get("http://localhost:3000/user");
      const allUsers = response.data;
      
      // VAŽNO: Administratori se NE prikazuju u listi jer NE MOGU biti blokirani
      // Samo registrovani korisnici (Kupci i Prodavci) mogu biti blokirani
      const nonAdminUsers = allUsers.filter(user => user.role !== "ADMINISTRATOR");
      setUsers(nonAdminUsers);
      setFilteredUsers(nonAdminUsers);
    } catch (error) {
      console.error("Greška pri učitavanju korisnika:", error);
      alert("Greška pri učitavanju korisnika");
    }
  };

  const handleBlockToggle = async (userId, currentBlockedStatus, userRole) => {
    // Dodatna zaštita - ne dozvoljavamo blokiranje administratora
    if (userRole === "ADMINISTRATOR") {
      alert("Ne možete blokirati administratora!");
      return;
    }

    const action = currentBlockedStatus ? "odblokirate" : "blokirate";
    if (!window.confirm(`Da li ste sigurni da želite da ${action} ovog korisnika?`)) {
      return;
    }

    try {
      const newBlockedStatus = !currentBlockedStatus;
      const response = await axios.put(`http://localhost:3000/user/${userId}/block`, {
        blocked: newBlockedStatus
      });
      
      // Ako je blokirani/odblokirani korisnik trenutno ulogovan negde, osveži njegove podatke
      const updatedUser = response.data;
      const storedUser = localStorage.getItem("currentUser");
      if (storedUser) {
        const currentStoredUser = JSON.parse(storedUser);
        if (currentStoredUser.id === userId) {
          // Ažuriraj blocked status u localStorage
          currentStoredUser.blocked = updatedUser.blocked;
          localStorage.setItem("currentUser", JSON.stringify(currentStoredUser));
        }
      }
      
      alert(newBlockedStatus ? "Korisnik je uspešno blokiran!" : "Korisnik je uspešno odblokiran!");
      loadUsers(); 
    } catch (error) {
      console.error("Greška pri blokiranju korisnika:", error);
      
      if (error.response?.status === 403) {
        alert("Ne možete blokirati administratora!");
      } else {
        alert("Greška pri blokiranju/odblokiranju korisnika");
      }
    }
  };

  
  useEffect(() => {
    let filtered = users;

   
    if (filterRole !== "ALL") {
      if (filterRole === "BLOCKED") {
        // Poseban filter za blokirane korisnike
        filtered = filtered.filter(user => user.blocked === true);
      } else {
        filtered = filtered.filter(user => user.role === filterRole);
      }
    }

    
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  }, [filterRole, searchTerm, users]);

  const renderStars = (rating) => {
    return "⭐".repeat(Math.round(rating)) + "☆".repeat(5 - Math.round(rating));
  };

  const handleLogout = () => {
    logoutAndRedirect(navigate);
  };

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div className="header-left">
          <span className="logo-text">WebShop</span>
          
          <button
            className="nav-button"
            onClick={handleLogout}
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
        <h1 className="admin-title">Administrator Panel</h1>
        <p className="subtitle">Upravljanje registrovanim korisnicima (Kupci i Prodavci). Administratori ne mogu biti blokirani.</p>

        <div className="admin-controls">
        <div className="filter-section">
          <label>Filtriraj po ulozi:</label>
          <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
            <option value="ALL">Svi korisnici</option>
            <option value="KUPAC">Kupci</option>
            <option value="PRODAVAC">Prodavci</option>
            <option value="BLOCKED">🚫 Samo blokirani</option>
          </select>
        </div>

        <div className="search-section">
          <label>Pretraga:</label>
          <input
            type="text"
            placeholder="Pretražite po imenu, prezimenu, username-u ili email-u..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="users-stats">
        <div className="stat-card">
          <h3>Ukupno korisnika</h3>
          <p className="stat-number">{users.length}</p>
        </div>
        <div className="stat-card">
          <h3>Kupci</h3>
          <p className="stat-number">{users.filter(u => u.role === "KUPAC").length}</p>
        </div>
        <div className="stat-card">
          <h3>Prodavci</h3>
          <p className="stat-number">{users.filter(u => u.role === "PRODAVAC").length}</p>
        </div>
        <div className="stat-card">
          <h3>Blokirani</h3>
          <p className="stat-number">{users.filter(u => u.blocked).length}</p>
        </div>
      </div>

      <div className="users-table-container">
        <h2>Korisnici ({filteredUsers.length})</h2>
        
        {filteredUsers.length === 0 ? (
          <p className="no-users">Nema korisnika za prikaz</p>
        ) : (
          <table className="users-table">
            <thead>
              <tr>
                <th>Korisničko ime</th>
                <th>Ime i prezime</th>
                <th>Email</th>
                <th>Telefon</th>
                <th>Uloga</th>
                <th>Ocena</th>
                <th>Status</th>
                <th>Akcije</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id} className={user.blocked ? "blocked-user" : ""}>
                  <td>
                    <strong>@{user.username}</strong>
                  </td>
                  <td>{user.firstName} {user.lastName}</td>
                  <td>{user.email}</td>
                  <td>{user.phoneNumber}</td>
                  <td>
                    <span className={`role-badge ${user.role.toLowerCase()}`}>
                      {user.role === "KUPAC" ? "Kupac" : "Prodavac"}
                    </span>
                  </td>
                  <td>
                    {user.averageRating > 0 ? (
                      <div className="rating-cell">
                        <span className="stars">{renderStars(user.averageRating)}</span>
                        <span className="rating-number">{user.averageRating.toFixed(1)}</span>
                        <span className="review-count">({user.reviewCount})</span>
                      </div>
                    ) : (
                      <span className="no-rating">Nema recenzija</span>
                    )}
                  </td>
                  <td>
                    <span className={`status-badge ${user.blocked ? "blocked" : "active"}`}>
                      {user.blocked ? "🚫 Blokiran" : "✅ Aktivan"}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`action-btn ${user.blocked ? "unblock-btn" : "block-btn"}`}
                      onClick={() => handleBlockToggle(user.id, user.blocked, user.role)}
                    >
                      {user.blocked ? "Odblokiraj" : "Blokiraj"}
                    </button>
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

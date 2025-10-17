import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./SuspiciousUsersPage.css";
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

export default function SuspiciousUsersPage() {
  const [suspiciousUsers, setSuspiciousUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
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
    loadSuspiciousUsers();
  }, [navigate]);

  const loadSuspiciousUsers = async () => {
    try {
      const response = await axios.get("http://localhost:3000/user/suspicious");
      setSuspiciousUsers(response.data);
      setFilteredUsers(response.data);
    } catch (error) {
      console.error("Greška pri učitavanju sumnjivих korisnika:", error);
      alert("Greška pri učitavanju sumnjivих korisnika");
    }
  };

  useEffect(() => {
    let filtered = suspiciousUsers;

    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  }, [searchTerm, suspiciousUsers]);

  const handleBlockUser = async (userId, isBlocked) => {
    if (!window.confirm(`Da li ste sigurni da želite da ${isBlocked ? 'odblokirate' : 'blokirate'} ovog korisnika?`)) {
      return;
    }

    try {
      const response = await axios.put(`http://localhost:3000/user/${userId}/block`, {
        blocked: !isBlocked
      });
      
     
      const updatedUser = response.data;
      const storedUser = localStorage.getItem("currentUser");
      if (storedUser) {
        const currentStoredUser = JSON.parse(storedUser);
        if (currentStoredUser.id === userId) {
       
          currentStoredUser.blocked = updatedUser.blocked;
          localStorage.setItem("currentUser", JSON.stringify(currentStoredUser));
        }
      }
      
      alert(isBlocked ? "Korisnik je odblokiran!" : "Korisnik je blokiran!");
      loadSuspiciousUsers();
    } catch (error) {
      console.error("Greška pri blokiranju korisnika:", error);
      alert("Greška pri blokiranju korisnika");
    }
  };

  const handleLogout = () => {
    logoutAndRedirect(navigate);
  };

  return (
    <div className="suspicious-users-page">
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
        <h1 className="admin-title">Sumnjivi korisnici</h1>
        <p className="subtitle">Korisnici sa više od 5 otkazivanja u poslednjih 30 dana</p>

        <div className="search-controls">
          <input
            type="text"
            className="search-input"
            placeholder="Pretraži korisnike..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="stats-container">
          <div className="stat-card">
            <h3>Ukupno sumnjivих</h3>
            <p className="stat-number">{suspiciousUsers.length}</p>
          </div>
          <div className="stat-card">
            <h3>Blokirani</h3>
            <p className="stat-number">{suspiciousUsers.filter(u => u.blocked).length}</p>
          </div>
          <div className="stat-card">
            <h3>Aktivni</h3>
            <p className="stat-number">{suspiciousUsers.filter(u => !u.blocked).length}</p>
          </div>
        </div>

        <div className="users-table-container">
          <h2>Lista sumnjivih korisnika ({filteredUsers.length})</h2>
          
          {filteredUsers.length === 0 ? (
            <p className="no-data">Nema sumnjivих korisnika za prikaz</p>
          ) : (
            <table className="users-table">
              <thead>
                <tr>
                  <th>Korisničko ime</th>
                  <th>Ime i prezime</th>
                  <th>Email</th>
                  <th>Broj otkazivanja (30 dana)</th>
                  <th>Poslednje otkazivanje</th>
                  <th>Status</th>
                  <th>Akcije</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className={user.blocked ? "blocked-row" : ""}>
                    <td>
                      <strong>@{user.username}</strong>
                    </td>
                    <td>{user.firstName} {user.lastName}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className="cancellation-badge">
                        {user.cancellationsLast30Days || 0}
                      </span>
                    </td>
                    <td>
                      {user.lastCancellationDate 
                        ? new Date(user.lastCancellationDate).toLocaleDateString('sr-RS')
                        : 'N/A'
                      }
                    </td>
                    <td>
                      <span className={`status-badge ${user.blocked ? "blocked" : "active"}`}>
                        {user.blocked ? "Blokiran" : "Aktivan"}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`action-btn ${user.blocked ? "unblock-btn" : "block-btn"}`}
                        onClick={() => handleBlockUser(user.id, user.blocked)}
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

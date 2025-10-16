import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminReportsPage.css';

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

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [adminNote, setAdminNote] = useState('');
  const [action, setAction] = useState(''); // 'approve' or 'reject'
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user || user.role !== 'ADMINISTRATOR') {
      alert('Samo administratori mogu pristupiti ovoj stranici');
      navigate('/products');
      return;
    }
    setCurrentUser(user);
    loadReports();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/');
  };

  const loadReports = async () => {
    try {
      const response = await axios.get('http://localhost:3000/api/admin/reports');
      setReports(response.data);
      setFilteredReports(response.data);
    } catch (error) {
      console.error('Greška pri učitavanju prijava:', error);
      alert('Greška pri učitavanju prijava');
    }
  };

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredReports(reports);
    } else {
      setFilteredReports(reports.filter(r => r.status === statusFilter));
    }
  }, [statusFilter, reports]);

  const handleApprove = (report) => {
    setSelectedReport(report);
    setAction('approve');
    setAdminNote('');
    setShowModal(true);
  };

  const handleReject = (report) => {
    setSelectedReport(report);
    setAction('reject');
    setAdminNote('');
    setShowModal(true);
  };

  const handleConfirm = async () => {
    if (!selectedReport) return;

    if (action === 'reject' && !adminNote.trim()) {
      alert('Morate uneti razlog odbijanja!');
      return;
    }

    // Provera da li je korisnik već blokiran
    if (action === 'approve' && selectedReport.reportedUserBlocked) {
      alert('Ovaj korisnik je već blokiran! Ne možete ga ponovo blokirati.');
      return;
    }

    try {
      const status = action === 'approve' ? 'reseno' : 'odbijeno';
      
      await axios.patch(`http://localhost:3000/api/admin/reports/${selectedReport.id}`, {
        status: status,
        adminNote: adminNote || undefined,
        adminId: currentUser.id
      });

      alert(action === 'approve' 
        ? 'Prijava uspešno prihvaćena. Korisnik je blokiran i email-ovi su poslati.' 
        : 'Prijava uspešno odbijena. Email je poslat podnosiocu.');
      
      setShowModal(false);
      setSelectedReport(null);
      setAdminNote('');
      loadReports();
    } catch (error) {
      console.error('Greška pri procesiranju prijave:', error);
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Greška pri procesiranju prijave';
      alert(errorMessage);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      'na_cekanju': { text: 'Na čekanju', class: 'status-pending' },
      'reseno': { text: 'Prihvaćeno', class: 'status-resolved' },
      'odbijeno': { text: 'Odbijeno', class: 'status-rejected' }
    };
    const badge = badges[status] || { text: status, class: '' };
    return <span className={`status-badge ${badge.class}`}>{badge.text}</span>;
  };

  return (
    <div className="admin-reports-page">
      <header className="admin-header">
        <div className="header-left">
          <span className="logo-text">WebShop</span>
          
          <button
            className="nav-button"
            onClick={() => navigate('/admin/dashboard')}
          >
            Dashboard
          </button>

          <button
            className="nav-button"
            onClick={() => navigate('/admin/reviews')}
          >
            Recenzije
          </button>

          <button
            className="nav-button"
            onClick={() => navigate('/admin/reports')}
          >
            Prijave korisnika
          </button>

          <button
            className="nav-button"
            onClick={() => navigate('/admin/suspicious')}
          >
            Sumnjivi korisnici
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
        <h1 className="admin-title">📋 Prijave korisnika</h1>
        <p className="subtitle">Pregled svih prijava. Možete prihvatiti ili odbiti svaku prijavu.</p>

      <div className="filters">
        <label>
          Filter po statusu:
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">Sve prijave</option>
            <option value="na_cekanju">Na čekanju</option>
            <option value="reseno">Prihvaćeno</option>
            <option value="odbijeno">Odbijeno</option>
          </select>
        </label>
        <div className="stats">
          <span>Ukupno: {reports.length}</span>
          <span>Na čekanju: {reports.filter(r => r.status === 'na_cekanju').length}</span>
          <span>Prihvaćeno: {reports.filter(r => r.status === 'reseno').length}</span>
          <span>Odbijeno: {reports.filter(r => r.status === 'odbijeno').length}</span>
        </div>
      </div>

      <div className="reports-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Prijavljeni korisnik</th>
              <th>Podnosilac</th>
              <th>Razlog</th>
              <th>Tip</th>
              <th>Status</th>
              <th>Akcije</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.length === 0 ? (
              <tr>
                <td colSpan="7" className="no-data">Nema prijava za prikaz</td>
              </tr>
            ) : (
              filteredReports.map(report => {
                const reportedUserName = report.reportedBy === 'KUPAC' ? report.sellerName : report.buyerName;
                const reporterName = report.reportedBy === 'KUPAC' ? report.buyerName : report.sellerName;
                
                return (
                <tr key={report.id}>
                  <td>{report.id}</td>
                  <td>
                    <div className="user-cell">
                      <strong>{reportedUserName}</strong>
                    </div>
                  </td>
                  <td>
                    <div className="user-cell">
                      <strong>{reporterName}</strong>
                    </div>
                  </td>
                  <td>
                    <div className="reason-cell">
                      {report.reason}
                      {report.description && (
                        <small>{report.description}</small>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={`type-badge ${report.reportedBy === 'KUPAC' ? 'buyer' : 'seller'}`}>
                      {report.reportedBy === 'KUPAC' ? 'Kupac → Prodavac' : 'Prodavac → Kupac'}
                    </span>
                  </td>
                  <td>{getStatusBadge(report.status)}</td>
                  <td className="actions-cell">
                    {report.reportedUserBlocked && report.status === 'na_cekanju' && (
                      <span className="completed-text" style={{color: '#dc3545'}}>
                        ⚠️ Korisnik već blokiran
                      </span>
                    )}
                    {!report.reportedUserBlocked && report.status === 'na_cekanju' && (
                      <>
                        <button 
                          className="approve-btn"
                          onClick={() => handleApprove(report)}
                        >
                          ✓ Prihvati
                        </button>
                        <button 
                          className="reject-btn"
                          onClick={() => handleReject(report)}
                        >
                          ✗ Odbij
                        </button>
                      </>
                    )}
                    {report.status === 'reseno' && (
                      <span className="completed-text">✓ Prihvaćeno</span>
                    )}
                    {report.status === 'odbijeno' && (
                      <span className="completed-text">
                        ✗ Odbijeno
                        {report.adminNote && <small>Razlog: {report.adminNote}</small>}
                      </span>
                    )}
                  </td>
                </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showModal && selectedReport && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>
              {action === 'approve' ? '✓ Prihvatanje prijave' : '✗ Odbijanje prijave'}
            </h2>
            
            <div className="modal-info">
              <p><strong>Prijavljeni korisnik:</strong> {
                selectedReport.reportedBy === 'KUPAC' 
                  ? selectedReport.sellerName 
                  : selectedReport.buyerName
              }</p>
              <p><strong>Podnosilac prijave:</strong> {
                selectedReport.reportedBy === 'KUPAC' 
                  ? selectedReport.buyerName 
                  : selectedReport.sellerName
              }</p>
              <p><strong>Razlog prijave:</strong> {selectedReport.reason}</p>
              <p><strong>Opis:</strong> {selectedReport.description || 'Nema opisa'}</p>
              {selectedReport.reportedUserBlocked && (
                <p style={{color: '#dc3545', fontWeight: 'bold'}}>
                  ⚠️ NAPOMENA: Ovaj korisnik je već blokiran!
                </p>
              )}
            </div>

            {action === 'approve' && !selectedReport.reportedUserBlocked && (
              <div className="warning-box">
                <p>⚠️ <strong>Upozorenje:</strong></p>
                <ul>
                  <li>Korisnik će biti BLOKIRAN</li>
                  <li>Svi proizvodi korisnika će biti OBRISANI</li>
                </ul>
              </div>
            )}

            {action === 'approve' && selectedReport.reportedUserBlocked && (
              <div className="warning-box" style={{backgroundColor: '#f8d7da', borderColor: '#dc3545'}}>
                <p style={{color: '#721c24'}}>🚫 <strong>Akcija nije moguća:</strong></p>
                <ul>
                  <li style={{color: '#721c24'}}>Korisnik je već blokiran</li>
                  <li style={{color: '#721c24'}}>Ne možete ponovo blokirati već blokiranog korisnika</li>
                </ul>
              </div>
            )}

            {action === 'reject' && (
              <div className="form-group">
                <label>Razlog odbijanja: *</label>
                <textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Unesite razlog zašto odbijate ovu prijavu..."
                  rows={4}
                  required
                />
              </div>
            )}

            <div className="modal-actions">
              <button 
                className="cancel-btn"
                onClick={() => setShowModal(false)}
              >
                Otkaži
              </button>
              {!(action === 'approve' && selectedReport.reportedUserBlocked) && (
                <button 
                  className={action === 'approve' ? 'confirm-approve-btn' : 'confirm-reject-btn'}
                  onClick={handleConfirm}
                >
                  {action === 'approve' ? 'Potvrdi prihvatanje' : 'Potvrdi odbijanje'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

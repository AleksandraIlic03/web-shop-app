import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import logoutAndRedirect from "../../utils/logout";
import ReportCustomerModal from "../ReportCustomerPage/ReportCustomerPage";
import ProductContainer from "./PendingProductContainer"; 
import "./PendingOrdersPage.css";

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

export default function PendingOrdersPage() {
  const [products, setProducts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(user);
  }, []);

 
  useEffect(() => {
    fetch("http://localhost:3000/products/requests") 
      .then((res) => res.json())
      .then((data) => {
        console.log("Received products:", data);
        setProducts(data);
      })
      .catch((err) => console.error(err));
  }, []);

  const handleApprove = (product) => {
    fetch(`http://localhost:3000/products/${product.id}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    })
      .then((res) => res.json())
      .then(() => setProducts((prev) => prev.filter((p) => p.id !== product.id)));
  };

  const handleReject = (product) => {
    const reason = product.reason; 
    if (!reason?.trim()) return; 

    fetch(`http://localhost:3000/products/${product.id}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    })
      .then((res) => res.json())
      .then(() => setProducts((prev) => prev.filter((p) => p.id !== product.id)));
  };

  const handleLogout = () => {
    logoutAndRedirect(navigate);
  };

  const navigateToProfile = () => {
    navigate('/profile');
  };

  const openReportModal = () => {
    navigate('/products', { state: { openReportModal: true } });
  };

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
      } finally {
        
      }
    };

    fetchBuyers();
  }, [currentUser, isReportCustomerModalOpen]);

  return (
    <div id="pending-orders-page">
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
     isCustomer={currentUser.role === 'KUPAC'}
     isSeller={currentUser.role === 'PRODAVAC'}
   />
   )}
</div>
      </header>

      <div id="products">
        <h3>Requests</h3>
        <ProductContainer
            products={products}
            onApprove={handleApprove}
            onReject={handleReject}
        />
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

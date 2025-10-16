import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProductContainer from "./PendingProductContainer"; 
import "./PendingOrdersPage.css";

const UserDropdown = ({ username, handleLogout }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="user-dropdown">
      <div className="dropdown-toggle" onClick={() => setIsOpen(!isOpen)}>
        <span className="user-name">{username}</span>
        <span className="dropdown-arrow">{isOpen ? "▲" : "▼"}</span>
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
    localStorage.removeItem("currentUser");
    setCurrentUser(null);
    navigate("/", { replace: true });
  };

  return (
    <div id="pending-orders-page">
      <header className="products-header">
        <div className="header-left">
          <span className="logo-text">WebShop</span> 
          
          <button className="nav-button home-button" onClick={() => navigate("/products")}>
            Home
          </button>

          {currentUser && currentUser.role === "PRODAVAC" && (
            <button
              className="nav-button offers-button"
              onClick={() => navigate("/offers")}
            >
              Offers
            </button>
          )}

            {currentUser && currentUser.role === "PRODAVAC" && (
                <button className="nav-button orders-nav-button" onClick={() => navigate("/orders")}>
                 Requests
                </button>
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
   <UserDropdown username={currentUser.username} handleLogout={handleLogout} />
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
    </div>
  );
}

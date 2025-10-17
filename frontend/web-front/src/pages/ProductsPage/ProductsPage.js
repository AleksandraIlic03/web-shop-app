import React, { useEffect, useReducer, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProductContainer from "./components/ProductContainer";
import { productActions, productsReducer } from "./productsReducer.js";
import { useProductsList } from "../../hooks/useProductsList";
import ReportSellerModal from "../ReportSellerPage/ReportSellerPage.js"; 
import ReportCustomerModal from "../ReportCustomerPage/ReportCustomerPage.js";
import "./ProductsPage.css";
import logoutAndRedirect from "../../utils/logout";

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
            <button className="report-button-dropdown" onClick={() => {
              setIsOpen(false);
              openReportCustomerModal(); 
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

export default function ProductsPage() {
  const [products, dispatch] = useReducer(productsReducer, []);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    minPrice: "",
    maxPrice: "",
    saleType: "",
    category: "",
    city: "",
  });
  
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isReportCustomerModalOpen, setIsReportCustomerModalOpen] = useState(false); 
  const [sellersForReport, setSellersForReport] = useState([]);
  const [buyersForReport, setBuyersForReport] = useState([]); 
  const [loadingSellers, setLoadingSellers] = useState(false);
  const [loadingBuyers, setLoadingBuyers] = useState(false);
  
  const [availableCities, setAvailableCities] = useState([]);
  
  const [categories, setCategories] = useState(["Sve kategorije"]);
  
  const productsPerPage = 6;
  const navigate = useNavigate();
  const productsList = useProductsList();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(user);
  }, []);

  
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/categories');
        if (response.ok) {
          const data = await response.json();
          const categoryNames = data.map(cat => cat.name);
          setCategories(["Sve kategorije", ...categoryNames]);
        } else {
          console.error('Greška pri učitavanju kategorija');
          setCategories(["Sve kategorije", "Elektronika", "Odeća", "Dekoracija", "Nameštaj"]);
        }
      } catch (error) {
        console.error('Greška pri komunikaciji sa serverom:', error);
        setCategories(["Sve kategorije", "Elektronika", "Odeća", "Dekoracija", "Nameštaj"]);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    if (!productsList) return;

    // Filtriraj obrisane proizvode i proizvode koji nisu na prodaju
    let filtered = productsList.filter((p) => p.status === "Na prodaju" && !p.deleted);

    if (currentUser && currentUser.role === "PRODAVAC") {
      filtered = filtered.filter((p) => p.sellerId === currentUser.id);
    }

    dispatch({ type: productActions.SET, payload: filtered });
    
    const cities = [...new Set(
      productsList
        .filter(p => p.location && p.location.city && !p.deleted)
        .map(p => p.location.city)
    )].sort();
    
    setAvailableCities(cities);
  }, [productsList, currentUser]);

  useEffect(() => {
    const fetchSellers = async () => {
      if (currentUser && currentUser.role === "KUPAC") {
        console.log('🔍 Učitavam prodavce za kupca:', currentUser.id);
        setLoadingSellers(true);
        try {
          const response = await fetch(`http://localhost:3000/api/sellers-for-report/${currentUser.id}`, {
            headers: {
              'Content-Type': 'application/json',
            }
          });

          if (response.ok) {
            const data = await response.json();
            console.log('✅ Prodavci učitani:', data);
            setSellersForReport(data);
          } else {
            console.error('❌ Greška pri učitavanju prodavaca, status:', response.status);
            setSellersForReport([]);
          }
        } catch (error) {
          console.error('❌ Greška pri komunikaciji sa serverom:', error);
          setSellersForReport([]);
        } finally {
          setLoadingSellers(false);
        }
      }
    };

    fetchSellers();
  }, [currentUser, isReportModalOpen]); 

  useEffect(() => {
    const fetchBuyers = async () => {
      if (currentUser && currentUser.role === "PRODAVAC") {
        console.log('🔍 Učitavam kupce za prodavca:', currentUser.id);
        setLoadingBuyers(true);
        try {
          const response = await fetch(`http://localhost:3000/api/buyers-for-report/${currentUser.id}`, {
            headers: {
              'Content-Type': 'application/json',
            }
          });

          if (response.ok) {
            const data = await response.json();
            console.log('✅ Kupci učitani:', data);
            setBuyersForReport(data);
          } else {
            console.error('❌ Greška pri učitavanju kupaca, status:', response.status);
            setBuyersForReport([]);
          }
        } catch (error) {
          console.error('❌ Greška pri komunikaciji sa serverom:', error);
          setBuyersForReport([]);
        } finally {
          setLoadingBuyers(false);
        }
      }
    };

    fetchBuyers();
  }, [currentUser, isReportCustomerModalOpen]); 

  const handleLogout = () => {
    logoutAndRedirect(navigate);
  };

  const toggleFilter = () => {
    setIsFilterOpen(!isFilterOpen);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
  };

  const handleCategorySelect = (category) => {
    const categoryValue = category === "Sve kategorije" ? "" : category;
    setSelectedCategory(categoryValue);

    let filtered = productsList.filter((p) => p.status === "Na prodaju");

    if (currentUser && currentUser.role === "PRODAVAC") {
      filtered = filtered.filter((p) => p.sellerId === currentUser.id);
    }

    if (categoryValue) {
      filtered = filtered.filter((p) => p.category === categoryValue);
    }

    if (filters.minPrice) {
      filtered = filtered.filter((p) => p.price >= parseFloat(filters.minPrice));
    }
    if (filters.maxPrice) {
      filtered = filtered.filter((p) => p.price <= parseFloat(filters.maxPrice));
    }
    if (filters.saleType) {
      filtered = filtered.filter((p) => p.saleType === filters.saleType);
    }
    if (filters.city) {
      filtered = filtered.filter((p) => p.location && p.location.city === filters.city);
    }

    dispatch({ type: productActions.SET, payload: filtered });
    setCurrentPage(1);
  };

  const applyFilters = () => {
    let filtered = productsList.filter((p) => p.status === "Na prodaju");

    if (currentUser && currentUser.role === "PRODAVAC") {
      filtered = filtered.filter((p) => p.sellerId === currentUser.id);
    }

    if (selectedCategory) {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    if (filters.minPrice) {
      filtered = filtered.filter(
        (p) => p.price >= parseFloat(filters.minPrice)
      );
    }
    if (filters.maxPrice) {
      filtered = filtered.filter(
        (p) => p.price <= parseFloat(filters.maxPrice)
      );
    }
    if (filters.saleType) {
      filtered = filtered.filter((p) => p.saleType === filters.saleType);
    }
    if (filters.category) {
      filtered = filtered.filter((p) => p.category === filters.category);
    }
    if (filters.city) {
      filtered = filtered.filter((p) => p.location && p.location.city === filters.city);
    }

    dispatch({ type: productActions.SET, payload: filtered });
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      minPrice: "",
      maxPrice: "",
      saleType: "",
      category: "",
      city: "",
    });
    setSelectedCategory("");

    let filtered = productsList.filter((p) => p.status === "Na prodaju");
    if (currentUser && currentUser.role === "PRODAVAC") {
      filtered = filtered.filter((p) => p.sellerId === currentUser.id);
    }
    dispatch({ type: productActions.SET, payload: filtered });
    setCurrentPage(1);
  };

  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(products.length / productsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const navigateToProfile = () => {
    navigate('/profile');
  };

  const openReportModal = () => {
    if (sellersForReport.length === 0 && !loadingSellers) {
      alert('Nemate prodavce koje možete prijaviti. Prvo morate kupiti neki proizvod.');
      return;
    }
    setIsReportModalOpen(true);
  };

  const closeReportModal = () => {
    setIsReportModalOpen(false);
  };

  const openReportCustomerModal = () => {
    if (buyersForReport.length === 0 && !loadingBuyers) {
      alert('Nemate kupce koje možete prijaviti. Prvo morate prodati neki proizvod.');
      return;
    }
    setIsReportCustomerModalOpen(true);
  };

  const closeReportCustomerModal = () => {
    setIsReportCustomerModalOpen(false);
  };

  return (
    <div id="web-shop">
      <header className="products-header">
        <div className="header-left">
          <span className="logo-text">WebShop</span>

          <button
            className="nav-button home-button"
            onClick={() => {
             
              if (!currentUser) {
                navigate('/');
              }
            }}
          >
            Home
          </button>

          <button
            className="nav-button users-button"
            onClick={() => navigate("/users", { state: { from: 'productsHeader' } })}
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
          <div className="search-container">
            <input
              type="text"
              placeholder="Pretraži proizvode..."
              className="search-input"
              onChange={(e) => {
                const searchTerm = e.target.value.toLowerCase();
                if (searchTerm === "") {
                  let filtered = productsList.filter(
                    (p) => p.status === "Na prodaju"
                  );
                  if (currentUser && currentUser.role === "PRODAVAC") {
                    filtered = filtered.filter(
                      (p) => p.sellerId === currentUser.id
                    );
                  }
                  dispatch({ type: productActions.SET, payload: filtered });
                } else {
                  const filteredProducts = products.filter(
                    (product) =>
                      product.name.toLowerCase().includes(searchTerm) ||
                      product.description.toLowerCase().includes(searchTerm)
                  );
                  dispatch({
                    type: productActions.SET,
                    payload: filteredProducts,
                  });
                }
                setCurrentPage(1);
              }}
            />
            <span className="search-icon"> 🔍︎ </span>
          </div>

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

      <nav className="category-navigation">
        {categories.map((category) => (
          <button
            key={category}
            className={`category-nav-button ${
              (category === "Sve kategorije" && selectedCategory === "") ||
              selectedCategory === category
                ? "active"
                : ""
            }`}
            onClick={() => handleCategorySelect(category)}
          >
            {category}
          </button>
        ))}
      </nav>

      <div className="pagination-filter-container">
        <div className="pagination-controls">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              className={`page-button ${currentPage === pageNum ? 'active' : ''}`}
              onClick={() => handlePageChange(pageNum)}
            >
              {pageNum}
            </button>
          ))}
        </div>
        
        <button className="filter-toggle-button" onClick={toggleFilter}>
          {isFilterOpen ? "Sakrij filtere" : "Filteri"} ⬇︎
        </button>
      </div>

      {isFilterOpen && (
        <div className="filter-sidebar">
          <div className="filter-sidebar-content">
            <div className="filter-header">
              <h3>Filteri</h3>
              <button
                className="close-filter-button"
                onClick={toggleFilter}
              >
                ×
              </button>
            </div>

            <div className="filter-group">
              <label>Min cena:</label>
              <input
                type="number"
                value={filters.minPrice}
                onChange={(e) =>
                  handleFilterChange("minPrice", e.target.value)
                }
                placeholder="0"
              />
            </div>

            <div className="filter-group">
              <label>Max cena:</label>
              <input
                type="number"
                value={filters.maxPrice}
                onChange={(e) =>
                  handleFilterChange("maxPrice", e.target.value)
                }
                placeholder="Bez limita"
              />
            </div>

            <div className="filter-group">
              <label>Tip prodaje:</label>
              <select
                value={filters.saleType}
                onChange={(e) =>
                  handleFilterChange("saleType", e.target.value)
                }
              >
                <option value="">Svi tipovi</option>
                <option value="FIKSNA">Fiksna cena</option>
                <option value="AUKCIJA">Aukcija</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Kategorija:</label>
              <select
                value={filters.category}
                onChange={(e) =>
                  handleFilterChange("category", e.target.value)
                }
              >
                <option value="">Sve kategorije</option>
                {categories
                  .filter(cat => cat !== "Sve kategorije")
                  .map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))
                }
              </select>
            </div>

            <div className="filter-group">
              <label>Grad/Lokacija:</label>
              <select
                value={filters.city}
                onChange={(e) =>
                  handleFilterChange("city", e.target.value)
                }
              >
                <option value="">Svi gradovi</option>
                {availableCities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-buttons">
              <button className="apply-filter-button" onClick={applyFilters}>
                Primeni filtere
              </button>
              <button className="clear-filter-button" onClick={clearFilters}>
                Obriši filtere
              </button>
            </div>
          </div>
        </div>
      )}

      <div id="products">
        <ProductContainer products={currentProducts} />
      </div>

      {currentUser && currentUser.role === "PRODAVAC" && (
        <button className="add-button" onClick={() => navigate("/create")}>
          Dodaj proizvod
        </button>
      )}

      {currentUser && currentUser.role === "KUPAC" && (
        <ReportSellerModal
          isOpen={isReportModalOpen}
          onClose={closeReportModal}
          sellers={sellersForReport}
          buyers={undefined}
          reportType="seller"
        />
      )}

      {currentUser && currentUser.role === "PRODAVAC" && (
        <ReportCustomerModal
          isOpen={isReportCustomerModalOpen}
          onClose={closeReportCustomerModal}
          buyers={buyersForReport}
        />
      )}
    </div>
  );
}
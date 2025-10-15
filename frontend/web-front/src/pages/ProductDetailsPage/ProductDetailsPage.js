import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./ProductDetailsPage.css";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [seller, setSeller] = useState(null);
  const [offer, setOffer] = useState("");
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || { role: "GUEST" };

  // funkcija za učitavanje proizvoda i prodavca
  const loadProduct = useCallback(async () => {
    try {
      const res = await axios.get(`http://localhost:3000/products/${id}`);
      setProduct(res.data);
      
      // Učitaj podatke o prodavcu
      if (res.data.sellerId) {
        const sellerRes = await axios.get(`http://localhost:3000/user/${res.data.sellerId}`);
        setSeller(sellerRes.data);
      }
    } catch {
      alert("Greška pri učitavanju proizvoda");
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleDelete = () => {
    axios.delete(`http://localhost:3000/products/${id}`)
      .then(() => {
        alert("Proizvod uspešno obrisan");
        navigate("/products", { replace: true });
      })
      .catch(() => alert("Greška pri brisanju proizvoda"));
  };

  const handleBuy = async () => {
    if (!currentUser || currentUser.role !== "KUPAC") {
      return alert("Samo kupac može da kupi proizvod");
    }

    try {
      if (product.saleType === "FIKSNA") {
        await axios.post(`http://localhost:3000/products/${product.id}/buy`, { userId: currentUser.id });
        alert("Kupovina uspešna!");
      } else if (product.saleType === "AUKCIJA") {
        const currentHighest = product.currentHighestOffer || product.price;

        if (!offer || Number(offer) <= currentHighest) {
          return alert("Ponuda mora biti veća od trenutne najviše ponude");
        }

        await axios.post(`http://localhost:3000/products/${product.id}/auction`, {
          buyerId: currentUser.id,
          price: Number(offer)
        });

        alert("Ponuda uspešno poslata!");
        setOffer("");

        // odmah osveži proizvod da prikaže novu ponudu
        await loadProduct();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Greška pri kupovini");
    }
  };

  if (!product) return <div>Učitavanje...</div>;

  return (
    <div id="product-details-page">
      <h1>{product.name}</h1>
      <p><strong>Opis:</strong> {product.description}</p>
      <p><strong>Kategorija:</strong> {product.category}</p>
      <p><strong>Cena:</strong> {product.price}</p>
      <p><strong>Tip prodaje:</strong> {product.saleType}</p>
      <p><strong>Datum objavljivanja:</strong> {product.createdAt}</p>
      {product.saleType === "AUKCIJA" && (
        <p><strong>Trenutna najviša ponuda:</strong> {product.currentHighestOffer || product.price}</p>
      )}
      
      {seller && (
        <div className="seller-info">
          <p>
            <strong>Prodavac:</strong> {seller.firstName} {seller.lastName} 
            {seller.averageRating > 0 ? (
              <span className="seller-rating">
                ⭐ {seller.averageRating.toFixed(1)}/5 ({seller.reviewCount} {seller.reviewCount === 1 ? 'recenzija' : 'recenzija'})
              </span>
            ) : (
              <span className="seller-rating"> (nema recenzija)</span>
            )}
          </p>
          <button 
            className="view-seller-profile-btn"
            onClick={() => navigate(`/seller-profile/${seller.id}`)}
          >
            Pogledaj sve recenzije
          </button>
        </div>
      )}

      <div className="button-group">
        {currentUser?.role === "PRODAVAC" && (
          <>
            <button onClick={() => navigate(`/edit/${product.id}`)}>Izmeni</button>
            <button onClick={handleDelete}>Obriši</button>
          </>
        )}
        <button onClick={() => navigate(-1)}>Nazad</button>
      </div>

      {currentUser?.role === "KUPAC" && product.status === "Na prodaju" && (
        <div className="purchase-section">
          {product.saleType === "AUKCIJA" && (
            <div className="auction-section">
              <label>Unesi ponudu:</label>
              <input
                type="number"
                value={offer}
                onChange={(e) => setOffer(e.target.value)}
              />
            </div>
          )}
          <button className="buy-button" onClick={handleBuy}>
            {product.saleType === "FIKSNA" ? "Kupi" : "Ponudi"}
          </button>
        </div>
      )}
    </div>
  );
}

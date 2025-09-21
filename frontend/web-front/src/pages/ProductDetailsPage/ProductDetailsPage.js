import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./ProductDetailsPage.css";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [offer, setOffer] = useState(""); // za aukciju
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`http://localhost:3000/products/${id}`)
      .then(res => setProduct(res.data))
      .catch(err => {
        console.error(err);
        alert("Greška pri učitavanju proizvoda");
      });
  }, [id]);

  const handleDelete = () => {
    axios.delete(`http://localhost:3000/products/${id}`)
      .then(() => {
        alert("Proizvod uspešno obrisan");
        navigate("/products", { replace: true }); 
      })
      .catch(err => {
        console.error(err);
        alert("Greška pri brisanju proizvoda");
      });
  };

  const handleBuy = () => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user) {
      alert("Morate biti prijavljeni da biste kupili proizvod.");
      navigate("/login");
      return;
    }

    if (product.saleType === "FIKSNA") {
      axios.post(`http://localhost:3000/buy/${product.id}`, { userId: user.id })
        .then(() => {
          alert("Kupovina uspešna!");
          navigate("/products");
        })
        .catch(err => {
          console.error(err);
          alert("Greška pri kupovini proizvoda");
        });
    } else if (product.saleType === "AUKCIJA") {
      if (!offer || Number(offer) <= 0 || Number(offer) <= product.price) {
        alert("Ponuda mora biti veća od trenutne cene");
        return;
      }
      axios.post(`http://localhost:3000/auction/${product.id}`, {
        userId: user.id,
        price: Number(offer),
      })
        .then(() => {
          alert("Ponuda uspešno poslata!");
          setOffer("");
        })
        .catch(err => {
          console.error(err);
          alert("Greška pri slanju ponude");
        });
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

      <div className="button-group">
        <button onClick={() => navigate(`/edit/${product.id}`)}>Izmeni</button>
        <button onClick={handleDelete}>Obriši</button>
        <button onClick={() => navigate(-1)}>Nazad</button>
      </div>

      {/* Polje za kupovinu / ponudu */}
      <div className="purchase-section">
        {product.saleType === "AUKCIJA" && (
          <div>
            <label>Unesi ponudu:</label>
            <input
              type="number"
              value={offer}
              onChange={(e) => setOffer(e.target.value)}
            />
          </div>
        )}
        <button onClick={handleBuy}>
          {product.saleType === "FIKSNA" ? "Kupi" : "Ponudi"}
        </button>
      </div>
    </div>
  );
}

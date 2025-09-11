import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./ProductDetailsPage.css";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`http://localhost:8080/WebShop/rest/products/${id}`)
      .then(res => setProduct(res.data))
      .catch(err => {
        console.error(err);
        alert("Greška pri učitavanju proizvoda");
      });
  }, [id]);

  const handleDelete = () => {
  axios.delete(`http://localhost:8080/WebShop/rest/products/${id}`)
    .then(() => {
      alert("Proizvod uspešno obrisan");
      navigate("/products", { replace: true }); 
    })
    .catch(err => {
      console.error(err);
      alert("Greška pri brisanju proizvoda");
    });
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
    </div>
  );
}

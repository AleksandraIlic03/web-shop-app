import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./ProductDetailsPage.css";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/WebShop/rest/products/${id}`);
        setProduct(response.data);
      } catch (error) {
        console.error("Greška pri učitavanju proizvoda:", error);
      }
    };
    fetchProduct();
  }, [id]);

  if (!product) return <div>Učitavanje...</div>;

  return (
    <div id="product-details-page">
      <h1>{product.name}</h1>
      <p><strong>Opis:</strong> {product.description}</p>
      <p><strong>Kategorija:</strong> {product.category}</p>
      <p><strong>Cena:</strong> {product.price}</p>
      <p><strong>Tip prodaje:</strong> {product.saleType}</p>
      <p><strong>Datum objavljivanja:</strong> {product.createdAt}</p>
      <button onClick={() => navigate(-1)}>Nazad</button>
    </div>
  );
}

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import ProductForm from "../ProductsPage/components/ProductForm";
import "./ProductEditPage.css";

export default function ProductEditPage() {
  const { id } = useParams();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`http://localhost:8080/WebShop/rest/products/${id}`)
      .then(res => setSelectedProduct(res.data))
      .catch(err => {
        console.error(err);
        alert("Greška pri učitavanju proizvoda");
      });
  }, [id]);

  const handleSubmit = () => {
    axios.put(`http://localhost:8080/WebShop/rest/products/${id}`, selectedProduct)
      .then(() => {
        alert("Proizvod uspešno izmenjen");
        navigate("/products", { replace: true }); 
      })
      .catch(err => {
        console.error(err);
        alert("Greška pri izmeni proizvoda");
      });
  };

  if (!selectedProduct) return <div>Učitavanje...</div>;

  return (
    <div id="product-edit-page">
      <h1>Izmeni proizvod</h1>
      <ProductForm
        handleSubmit={handleSubmit}
        selectedProduct={selectedProduct}
        setSelectedProduct={setSelectedProduct}
        mode="EDIT"
      />
      <button className="back-button" onClick={() => navigate(-1)}>Nazad</button>
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ProductForm from "../ProductsPage/components/ProductForm";
import { productActions, productsReducer } from "../ProductsPage/productsReducer";
import { useReducer } from "react";
import "./CreateProductPage.css";

export default function ProductCreatePage() {
  const [selectedProduct, setSelectedProduct] = useState({
    name: "",
    price: "",
    description: "",
    category: "",
    saleType: "FIKSNA",
  });

  const navigate = useNavigate();
  const [, dispatch] = useReducer(productsReducer, []); // koristi samo za eventualnu nadogradnju

  const handleSubmit = () => {
    axios.post("http://localhost:8080/WebShop/rest/products", selectedProduct)
      .then((response) => {
        alert("Novi proizvod uspešno kreiran");
        dispatch({ type: productActions.ADD, payload: response.data }); // opciono, ako želiš da lokalno ažuriraš
        navigate("/"); // vraća na listu proizvoda
      })
      .catch((err) => {
        console.error(err);
        alert("Greška pri kreiranju proizvoda");
      });
  };

return (
  <div id="product-create-page"> 
    <h1>Dodaj novi proizvod</h1>
    <ProductForm
      handleSubmit={handleSubmit}
      selectedProduct={selectedProduct}
      setSelectedProduct={setSelectedProduct}
      mode="CREATE"
    />
    <button className="back-button" onClick={() => navigate(-1)}>Nazad</button>
  </div>
);
}

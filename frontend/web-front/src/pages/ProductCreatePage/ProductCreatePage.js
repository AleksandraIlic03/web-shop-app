import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ProductForm from "../ProductsPage/components/ProductForm";
import { productActions, productsReducer } from "../ProductsPage/productsReducer.js";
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
  const [, dispatch] = useReducer(productsReducer, []); 

  const handleSubmit = () => {
    // Uzmi ulogovanog korisnika iz localStorage
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  
    if (!currentUser) {
      alert("Morate biti prijavljeni da biste dodali proizvod.");
      navigate("/login");
      return;
    }
  
    // Validacija polja
    if (!selectedProduct.name.trim() ||
        !selectedProduct.description.trim() ||
        !selectedProduct.category.trim() ||
        !selectedProduct.price) {
      alert("Sva polja su obavezna!");
      return;
    }
  
    // Pretvori cenu u broj i proveri da li je veća od 0
    const priceNumber = Number(selectedProduct.price);
    if (isNaN(priceNumber) || priceNumber <= 0) {
      alert("Cena mora biti veći broj od 0");
      return;
    }
  
    // Kreiraj proizvod za slanje na backend
    const productToSend = {
      ...selectedProduct,
      price: priceNumber,
      sellerId: currentUser.id
    };
  
    console.log("Slanje proizvoda:", productToSend); 
  
    axios.post("http://localhost:3000/products", productToSend)
      .then((response) => {
        const createdProduct = response.data;
  
        if (!currentUser.products) currentUser.products = [];
        currentUser.products.push(createdProduct.id);
        localStorage.setItem("currentUser", JSON.stringify(currentUser));
  
        alert("Novi proizvod uspešno kreiran");
        dispatch({ type: productActions.ADD, payload: createdProduct });
        navigate("/products");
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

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

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  const navigate = useNavigate();
  const [, dispatch] = useReducer(productsReducer, []); 

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert("Molimo izaberite sliku");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Slika ne sme biti veća od 5MB");
      return;
    }

    setSelectedImage(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Remove image
  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    // Reset input
    document.getElementById('image-input').value = '';
  };

  const handleSubmit = async () => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  
    if (!currentUser) {
      alert("Morate biti prijavljeni da biste dodali proizvod.");
      navigate("/login");
      return;
    }
  
    if (!selectedProduct.name.trim() ||
        !selectedProduct.description.trim() ||
        !selectedProduct.category.trim() ||
        !selectedProduct.price) {
      alert("Sva polja su obavezna!");
      return;
    }
  
    const priceNumber = Number(selectedProduct.price);
    if (isNaN(priceNumber) || priceNumber <= 0) {
      alert("Cena mora biti veći broj od 0");
      return;
    }

    setUploading(true);

    try {
      let imageUrl = null;

      // Upload slike ako postoji
      if (selectedImage) {
        const formData = new FormData();
        formData.append('image', selectedImage);

        const uploadResponse = await axios.post(
          "http://localhost:3000/api/upload-image", 
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          }
        );

        imageUrl = uploadResponse.data.image;
      }
  
      // Kreiraj proizvod za slanje na backend
      const productToSend = {
        ...selectedProduct,
        price: priceNumber,
        sellerId: currentUser.id,
        image: imageUrl || undefined
      };
  
      console.log("Slanje proizvoda:", productToSend); 
  
      const response = await axios.post("http://localhost:3000/products", productToSend);
      const createdProduct = response.data;

      if (!currentUser.products) currentUser.products = [];
      currentUser.products.push(createdProduct.id);
      localStorage.setItem("currentUser", JSON.stringify(currentUser));

      alert("Novi proizvod uspešno kreiran");
      dispatch({ type: productActions.ADD, payload: createdProduct });
      
      navigate("/products");
    } catch (err) {
      console.error(err);
      alert("Greška pri kreiranju proizvoda: " + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
    }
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
      
      <div className="image-upload-section">
        <h3>Slika proizvoda</h3>
        
        {!imagePreview ? (
          <button 
            type="button" 
            className="add-image-button"
            onClick={() => document.getElementById('image-input').click()}
            disabled={uploading}
          >
            Dodaj sliku
          </button>
        ) : (
          <div className="image-preview-container">
            <img src={imagePreview} alt="Preview" className="image-preview" />
            <button
              type="button"
              className="remove-image-button"
              onClick={removeImage}
              disabled={uploading}
            >
              Ukloni sliku
            </button>
          </div>
        )}
        
        <input
          id="image-input"
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleImageChange}
        />
        
        <p className="image-info">
          {selectedImage 
            ? `Izabrana slika: ${selectedImage.name}` 
            : 'Nijedna slika nije izabrana'}
        </p>
      </div>

      <button 
        className="back-button" 
        onClick={() => navigate(-1)}
        disabled={uploading}
      >
        Nazad
      </button>
      
      {uploading && <div className="loading-overlay">Uploadovanje...</div>}
    </div>
  );
}
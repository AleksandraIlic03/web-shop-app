import { useEffect, useReducer, useState } from "react";
import { useNavigate } from "react-router-dom"; 
import axios from "axios";
import ProductTable from "./components/ProductTable";
import ProductForm from "./components/ProductForm";
import { productActions, productsReducer } from "./productsReducer";
import { useProductsList } from "../../hooks/useProductsList";
import "./ProductsPage.css";

export default function ProductsPage() {
  const [products, dispatch] = useReducer(productsReducer, []);
  const [mode, setMode] = useState("BROWSE");
  const [selectedProduct, setSelectedProduct] = useState({ name: "", price: "", saleType: "FIKSNA" });
  const productsList = useProductsList();
  const navigate = useNavigate(); 

  useEffect(() => {
    dispatch({ type: productActions.SET, payload: productsList });
  }, [productsList]);


  const handleSubmit = () => {
    if (mode === "CREATE") {
      axios.post("http://localhost:8080/WebShop/rest/products", selectedProduct).then((response) => {
        alert("Novi proizvod uspešno kreiran");
        setMode("BROWSE");
        dispatch({ type: productActions.ADD, payload: response.data });
      });
    } else if (mode === "EDIT") {
      axios
        .put(`http://localhost:8080/WebShop/rest/products/${selectedProduct.id}`, selectedProduct)
        .then((response) => {
          alert("Proizvod uspešno izmenjen");
          setMode("BROWSE");
          dispatch({ type: productActions.UPDATE, payload: response.data });
        });
    }
  };

  const startEdit = (product) => {
    setSelectedProduct({ ...product, saleType: product.saleType || "FIKSNA" });
    setMode("EDIT");
  };

  const deleteProduct = (id) => {
    axios.delete(`http://localhost:8080/WebShop/rest/products/${id}`).then(() => {
      dispatch({ type: productActions.DELETE, payload: id });
    });
  };

  return (
    <div id="web-shop">
      <h1>Table</h1>

      <div id="products">
        <div>
          <h3>Lista proizvoda</h3>
          <ProductTable 
            products={products} 
            onEdit={startEdit} 
            onDelete={deleteProduct} 
          />
        </div>

        <p>
         
          <button className="dodaj" onClick={() => navigate("/create")}>
            Dodaj
          </button>
        </p>

       
        {(mode === "EDIT") && (
          <ProductForm
            handleSubmit={handleSubmit}
            selectedProduct={selectedProduct}
            setSelectedProduct={setSelectedProduct}
            mode={mode}
          />
        )}
      </div>
    </div>
  );
}

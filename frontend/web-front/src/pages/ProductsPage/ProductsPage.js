import { useEffect, useReducer, useState } from "react";
import axios from "axios";
import ProductTable from "./components/ProductTable";
import ProductForm from "./components/ProductForm";
import { productActions, productsReducer } from "./productsReducer";
import { useProductsList } from "../../hooks/useProductsList";
import "./ProductsPage.css";

export default function ProductsPage() {
  // Reducer za proizvode
  const [products, dispatch] = useReducer(productsReducer, []);
  const [mode, setMode] = useState("BROWSE");
  const [selectedProduct, setSelectedProduct] = useState({ name: "", price: "" });
  // Koristimo custom hook za dohvatanje proizvoda
  const productsList = useProductsList();

  // Kada se productsList promeni, ažuriraj reducer
  useEffect(() => {
    dispatch({ type: productActions.SET, payload: productsList });
  }, [productsList]);

  const showForm = () => {
    setMode("CREATE");
    setSelectedProduct({ name: "", price: "" });
  };

  const handleSubmit = () => {
    // Funkcija za submit forme (dodavanje ili izmena proizvoda)
    // Kada se proizvod uspešno doda ili izmeni na serveru, poziva se dispatch:
    // - Za dodavanje: dispatch({ type: "ADD", payload: noviProizvod }) dodaje novi proizvod u listu
    // - Za izmenu: dispatch({ type: "UPDATE", payload: izmenjeniProizvod }) menja postojeći proizvod u listi
    if (mode === "CREATE") {
      axios.post("http://localhost:8080/WebShop/rest/products", selectedProduct).then((response) => {
        alert("Novi proizvod uspešno kreiran");
        setMode("BROWSE");
        // Dodaj novi proizvod u stanje
        dispatch({ type: productActions.ADD, payload: response.data });
      });
    } else if (mode === "EDIT") {
      axios
        .put(`http://localhost:8080/WebShop/rest/products/${selectedProduct.id}`, selectedProduct)
        .then((response) => {
          alert("Proizvod uspešno izmenjen");
          setMode("BROWSE");
          // Izmeni postojeći proizvod u stanju
          dispatch({ type: productActions.UPDATE, payload: response.data });
        });
    }
  };

  const startEdit = (product) => {
    setSelectedProduct(product);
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
          <ProductTable products={products} onEdit={startEdit} onDelete={deleteProduct} />
        </div>

        <p>
          <button className="dodaj" onClick={showForm}>
            Dodaj
          </button>
        </p>

        {(mode === "CREATE" || mode === "EDIT") && (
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

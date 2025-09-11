import { useEffect, useReducer } from "react";
import ProductContainer from "./components/ProductContainer";
import { useNavigate } from "react-router-dom"; 
import { productActions, productsReducer } from "./productsReducer";
import { useProductsList } from "../../hooks/useProductsList";
import "./ProductsPage.css";

export default function ProductsPage() {
  const [products, dispatch] = useReducer(productsReducer, []);
  const navigate = useNavigate(); 



  const productsList = useProductsList();

  useEffect(() => {
    dispatch({ type: productActions.SET, payload: productsList });
  }, [productsList]);

  return (
    <div id="web-shop">
      <header 
        className="products-header">WebShop
        <button 
          className="home-button" 
          onClick={() => navigate("/")} >
          Home
        </button>

      </header>

      <div id="products">
        <div>
          <h3>Lista proizvoda</h3>
          <ProductContainer products={products} />
        </div>
      </div>

      <button className="add-button" onClick={() => navigate("/create")}>
            Dodaj proizvod
          </button>


    </div>
  );
}

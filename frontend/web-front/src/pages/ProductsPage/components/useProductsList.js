import { useState, useEffect } from "react";
import axios from "axios";

export function useProductsList() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get("http://localhost:8080/WebShop/rest/products/");
        setProducts(response.data);
      } catch (error) {
        console.error("Greška pri učitavanju proizvoda:", error);
      }
    };

    fetchProducts();
  }, []);

  return products;
}

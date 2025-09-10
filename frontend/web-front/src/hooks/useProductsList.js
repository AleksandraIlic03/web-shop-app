// useProductsList.js
// Custom hook za upravljanje listom proizvoda i asinhrono učitavanje sa servera
import { useState, useEffect } from "react";
import axios from "axios";

// Hook vraća samo listu proizvoda
export function useProductsList() {
  const [products, setProducts] = useState([]);

  // Funkcija za asinhrono učitavanje proizvoda
  const fetchProducts = async () => {
    try {
      const response = await axios.get("http://localhost:8080/WebShop/rest/products/");
      setProducts(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  // useEffect za učitavanje proizvoda pri mount-u
  useEffect(() => {
    fetchProducts();
  }, []);

  return products;
}

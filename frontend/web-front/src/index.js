import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import axios from "axios";

// Axios interceptor za proveru blokiranih korisnika
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 403) {
      const data = error.response.data;
      if (data.blocked || data.message?.includes("blokiran")) {
        localStorage.removeItem("currentUser");
        window.location.href = "/#/login";
        alert("Vaš nalog je blokiran. Kontaktirajte administratora.");
      }
    }
    return Promise.reject(error);
  }
);

// Dodavanje x-user-data header za svaki zahtev
axios.interceptors.request.use(
  (config) => {
    const currentUser = localStorage.getItem("currentUser");
    if (currentUser) {
      config.headers['x-user-data'] = currentUser;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

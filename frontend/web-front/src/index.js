import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import axios from "axios";

axios.interceptors.response.use(
  (response) => {
    if (response.config.method === 'put' && response.config.url?.includes('/user/') && response.config.url?.includes('/block')) {
      const updatedUser = response.data;
      const storedUser = localStorage.getItem("currentUser");
      if (storedUser) {
        const currentUser = JSON.parse(storedUser);
        if (currentUser.id === updatedUser.id) {
          currentUser.blocked = updatedUser.blocked;
          localStorage.setItem("currentUser", JSON.stringify(currentUser));
        }
      }
    }
    return response;
  },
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

window.addEventListener('storage', (e) => {
  if (e.key === 'currentUser' && e.newValue) {
    const updatedUser = JSON.parse(e.newValue);
    if (updatedUser.blocked) {
      localStorage.removeItem("currentUser");
      window.location.href = "/#/login";
      alert("Vaš nalog je blokiran. Kontaktirajte administratora.");
    }
  }
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

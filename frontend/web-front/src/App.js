import { HashRouter, Routes, Route } from "react-router-dom";


import ProductsPage from "./pages/ProductsPage/ProductsPage";

import "./App.css";

function App() {
  return (
    <div className="App">
      <HashRouter>
        <Routes>
         

        
           <Route path="/" element={<ProductsPage />} />
        </Routes>
      </HashRouter>
    </div>
  );
}

export default App;

import { useState, useEffect } from "react";
import "./ProductForm.css";

export default function ProductForm({ handleSubmit, selectedProduct, setSelectedProduct, mode }) {
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setErrors({});
  }, [selectedProduct]);

const validateField = (field, value) => {
  let error = "";
  const val = value ? value.toString() : "";
  switch (field) {
    case "name":  
      if (!val.trim()) error = "Naziv je obavezan";
      break;
    case "price":
      if (!val.trim()) error = "Cena je obavezna";
      else if (isNaN(Number(val)) || Number(val) <= 0) error = "Cena mora biti veća od 0";
      break;
    case "description":
      if (!val.trim()) error = "Opis je obavezan";
      break;
    case "category":
      if (!val.trim()) error = "Kategorija je obavezna";
      break;
    case "saleType":
      if (!val.trim()) error = "Tip prodaje je obavezan";
      break;
    default:
      break;
  }
  return error;
};


  const handleChange = (e) => {
    const { name, value } = e.target;
    setSelectedProduct((prev) => ({ ...prev, [name]: value }));

    setErrors((prev) => {
      const newErrors = { ...prev };
      const error = validateField(name, value);
      if (error) newErrors[name] = error;
      else delete newErrors[name];
      return newErrors;
    });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    
    const newErrors = {};
    ["name", "price", "description", "category", "saleType"].forEach((field) => {
      const error = validateField(field, selectedProduct[field] || "");
      if (error) newErrors[field] = error;
    });

    setErrors(newErrors);

  
    if (Object.keys(newErrors).length > 0) return;

    try {
      handleSubmit();
    } catch (err) {
      alert("Greška pri slanju podataka. Proveri konekciju ili server.");
      console.error(err);
    }
  };

  return (
    <form id="forma" onSubmit={handleFormSubmit}>
      <table>
        <tbody>
          <tr>
            <td>Naziv</td>
            <td>
              <input type="text" name="name" value={selectedProduct.name || ""} onChange={handleChange} />
              {errors.name && <div style={{ color: "red" }}>{errors.name}</div>}
            </td>
          </tr>
          <tr>
            <td>Opis</td>
            <td>
              <input type="text" name="description" value={selectedProduct.description || ""} onChange={handleChange} />
              {errors.description && <div style={{ color: "red" }}>{errors.description}</div>}
            </td>
          </tr>
          <tr>
            <td>Kategorija</td>
            <td>
              <input type="text" name="category" value={selectedProduct.category || ""} onChange={handleChange} />
              {errors.category && <div style={{ color: "red" }}>{errors.category}</div>}
            </td>
          </tr>
          <tr>
            <td>Cena</td>
            <td>
              <input type="text" name="price" value={selectedProduct.price || ""} onChange={handleChange} />
              {errors.price && <div style={{ color: "red" }}>{errors.price}</div>}
            </td>
          </tr>
          <tr>
            <td>Tip prodaje</td>
            <td>
              <select name="saleType" value={selectedProduct.saleType || "FIKSNA"} onChange={handleChange}>
                <option value="FIKSNA">FIKSNA</option>
                <option value="AUKCIJA">AUKCIJA</option>
              </select>
              {errors.saleType && <div style={{ color: "red" }}>{errors.saleType}</div>}
            </td>
          </tr>
          <tr>
            <td colSpan={2}>
              <input
                className="submit-dugme"
                type="submit"
                value={mode === "EDIT" ? "Izmeni" : "Pošalji"}
              />
            </td>
          </tr>
        </tbody>
      </table>
    </form>
  );
}

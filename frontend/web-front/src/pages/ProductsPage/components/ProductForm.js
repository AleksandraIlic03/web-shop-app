// Importujemo React hookove useState i useEffect
import { useState, useEffect } from "react";

// Importujemo CSS za stilizaciju forme
import "./ProductForm.css";
// ProductForm komponenta služi za dodavanje i izmenu proizvoda
// Prima sledeće propove:
// - handleSubmit: funkcija koja se poziva kada se forma submituje
// - selectedProduct: objekat sa podacima o proizvodu koji se trenutno uređuje
// - setSelectedProduct: funkcija za promenu podataka proizvoda
// - mode: string koji određuje da li je forma u režimu dodavanja ili izmene
export default function ProductForm({ handleSubmit, selectedProduct, setSelectedProduct, mode }) {
  // Lokalni state za greške pri validaciji
  // errors je objekat gde je ključ ime polja, a vrednost poruka greške
  const [errors, setErrors] = useState({});

  // useEffect se pokreće svaki put kada se promeni selectedProduct
  // Resetuje greške kada korisnik izabere novi proizvod za izmenu ili dodavanje
  useEffect(() => {
    setErrors({});
  }, [selectedProduct]);

  // Funkcija za validaciju pojedinačnog polja
  // field: ime polja ("name" ili "price"), value: vrednost tog polja
  const validateField = (field, value) => {
    let error = "";
    // Validacija za polje "name" (naziv proizvoda)
    if (field === "name") {
      // Ako je prazno ili samo razmak, greška
      if (!value.trim()) error = "Naziv je obavezan";
    }
    // Validacija za polje "price" (cena proizvoda)
    if (field === "price") {
      // Ako nije broj ili je manje ili jednako 0, greška
      if (!value || isNaN(value) || Number(value) <= 0) error = "Cena mora biti veća od 0";
    }
    // Ažuriramo errors objekat: dodajemo grešku ako postoji, brišemo ako nema
    // Funkcija setErrors koristi callback sa parametrom 'prev', koji predstavlja prethodno stanje errors objekta
    // Ovo je važno kada se više polja validira istovremeno, da ne izgubimo postojeće greške
    setErrors((prev) => {
      // Kopiramo prethodne greške u novi objekat
      const newErrors = { ...prev };
      if (error) {
        // Ako postoji greška za polje, dodaj je u errors
        newErrors[field] = error;
      } else {
        // Ako nema greške, obriši to polje iz errors
        delete newErrors[field];
      }
      // Vraćamo novi objekat sa ažuriranim greškama
      return newErrors;
    });
  };

  // Funkcija koja se poziva svaki put kad korisnik promeni vrednost u input polju
  // e je event objekat iz Reacta
  const handleChange = (e) => {
    const { name, value } = e.target; // name: "name" ili "price", value: nova vrednost
    // Ažuriramo state za proizvod
    setSelectedProduct((prev) => ({ ...prev, [name]: value }));
    // Validiramo polje odmah pri promeni
    validateField(name, value);
  };

  // Funkcija koja se poziva kada korisnik klikne na submit dugme
  // e je event objekat iz Reacta
  const handleFormSubmit = (e) => {
    e.preventDefault(); // Sprečava reload stranice
    // Validiramo oba polja pre slanja
    validateField("name", selectedProduct.name);
    validateField("price", selectedProduct.price);
    // Ako postoji bilo koja greška ili prazno polje, ne šaljemo podatke
    if (Object.keys(errors).length > 0 || !selectedProduct.name || !selectedProduct.price) {
      return;
    }
    // Pozivamo funkciju iz roditelja da obradi submit
    handleSubmit();
  };

  // Renderujemo JSX (HTML u Reactu)
  return (
    <form id="forma" onSubmit={handleFormSubmit}>
      {/* Koristimo tabelu za raspored polja */}
      <table>
        <tbody>
          <tr>
            <td>Naziv</td>
            <td>
              {/* Input za naziv proizvoda */}
              <input type="text" name="name" value={selectedProduct.name} onChange={handleChange} />
              {/* Prikaz greške ispod inputa ako postoji */}
              {errors.name && <div style={{ color: "red" }}>{errors.name}</div>}
            </td>
          </tr>
          <tr>
            <td>Cena</td>
            <td>
              {/* Input za cenu proizvoda */}
              <input type="number" name="price" value={selectedProduct.price} onChange={handleChange} />
              {/* Prikaz greške ispod inputa ako postoji */}
              {errors.price && <div style={{ color: "red" }}>{errors.price}</div>}
            </td>
          </tr>
          <tr>
            <td colSpan={2}>
              {/* Submit dugme, labela zavisi od moda */}
              <input
                className="submit-dugme"
                type="submit"
                value={mode === "EDIT" ? "Izmeni" : "Pošalji"}
                disabled={Object.keys(errors).length > 0}
              />
            </td>
          </tr>
        </tbody>
      </table>
    </form>
  );
}

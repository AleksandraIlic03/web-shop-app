class Product {
    constructor(id, name, description, category, price, saleType, createdAt) {
      
      // validacija za bekend
      if (!name || !name.trim()) throw new Error("Naziv je obavezan");
      if (!description || !description.trim()) throw new Error("Opis je obavezan");
      if (!category || !category.trim()) throw new Error("Kategorija je obavezna");
      if (isNaN(Number(price)) || Number(price) <= 0) throw new Error("Cena mora biti veća od 0");
      if (!["FIKSNA", "AUKCIJA"].includes(saleType)) throw new Error("Tip prodaje je obavezan");

      this.id = id;
      this.name = name;
      this.description = description;
      this.category = category;
      this.price = price;
      this.saleType = saleType;
      this.createdAt = createdAt || new Date().toLocaleDateString();
    }
  }
  
  module.exports = Product;
  
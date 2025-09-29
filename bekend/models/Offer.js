class Offer {
    constructor(id, price, buyerId) {
      if (isNaN(price) || price <= 0) {
        throw new Error("Cena mora biti veća od 0");
      }
      if (!buyerId) {
        throw new Error("Kupac je obavezan");
      }
  
      this.id = id;        
      this.price = price;  
      this.buyerId = buyerId; 
    }
  }
  
  module.exports = Offer;
  
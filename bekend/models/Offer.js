class Offer {
    constructor(id, price, buyerId, buyerName = null, dateCreated = null) {
      if (isNaN(price) || price <= 0) {
        throw new Error("Cena mora biti veća od 0");
      }
      if (!buyerId) {
        throw new Error("Kupac je obavezan");
      }
  
      this.id = id;        
      this.price = price;  
      this.buyerId = buyerId;
      this.buyerName = buyerName || null;
      this.dateCreated = dateCreated || new Date().toISOString();
    }
  }
  
  module.exports = Offer;
  
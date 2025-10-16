const fs = require('fs');
const path = require('path');
const Offer = require('../models/Offer');

class OfferDAO {
  constructor() {
    this.filePath = path.join(__dirname, '../data/offers.txt');
    this.offers = {};
    this.loadOffers();
  }

  loadOffers() {
    if (!fs.existsSync(this.filePath)) return;
    const lines = fs.readFileSync(this.filePath, 'utf-8').split('\n');

    for (let line of lines) {
      line = line.trim();
      if (!line) continue;

      const [id, buyerId, price, buyerName, dateCreated, status, createdAt] = line.split(';');
      this.offers[id] = new Offer(
        id, 
        Number(price), 
        buyerId, 
        buyerName || null,
        dateCreated || new Date().toISOString(),
        status || 'PENDING',
        createdAt || new Date().toISOString()
      );
    }
  }

  saveOffers() {
    const lines = Object.values(this.offers).map(o =>
      [o.id, o.buyerId, o.price, o.buyerName || '', o.dateCreated || new Date().toISOString(), o.status || 'PENDING', o.createdAt || new Date().toISOString()].join(';')
    );
    fs.writeFileSync(this.filePath, lines.join('\n'));
  }

  addOffer(buyerId, price, buyerName = null) {
    const maxId = Object.keys(this.offers).length === 0 ? 0
      : Math.max(...Object.keys(this.offers).map(x => parseInt(x)));
    const id = (maxId + 1).toString();
  
    const offer = new Offer(id, Number(price), buyerId, buyerName);
  
    this.offers[id] = offer;
    this.saveOffers(); 
    return offer;
  }
  

  getOffer(id) {
    return this.offers[id] || null;
  }

  getAllOffers() {
    return Object.values(this.offers);
  }

  updateOfferStatus(id, status) {
    const offer = this.offers[id];
    if (!offer) return null;
    
    offer.status = status;
    this.saveOffers();
    return offer;
  }
}

module.exports = OfferDAO;

const Offer = require('./Offer');
const Location = require('./Location');

class Product {
  constructor(
    id,
    name,
    image,
    description,
    category,
    price,
    saleType,
    sellerId,
    createdAt,
    offers = [],
    status = "Na prodaju",
    buyerId = null,
    currentBidder,
    isAuctionActive = true,
    rejectionReason = null,alreadyReported = false,
    location = null,
    deleted = false
  ) {
    if (!name?.trim()) throw new Error("Naziv je obavezan");
    if (!description?.trim()) throw new Error("Opis je obavezan");
    if (!category?.trim()) throw new Error("Kategorija je obavezna");
    if (isNaN(price) || price <= 0) throw new Error("Cena mora biti veća od 0");
    if (!["FIKSNA", "AUKCIJA"].includes(saleType)) throw new Error("Tip prodaje je obavezan");

    this.id = id;
    this.name = name;
    this.image = image || null;
    this.description = description;
    this.category = category;
    this.price = price;
    this.saleType = saleType;
    this.sellerId = sellerId;
    this.createdAt = createdAt || new Date().toLocaleDateString();
    this.status = status;
    this.buyerId = buyerId;
    this.offers = offers; 
    this.currentHighestOffer = offers.length > 0 ? Math.max(...offers.map(o => o.price)) : 0;
    this.currentBidder = currentBidder;
    this.isAuctionActive = isAuctionActive;
    this.rejectionReason = rejectionReason;
    this.deleted = deleted;
    this.alreadyReported = alreadyReported;
    // Parsiranje lokacije sa Location klasom
    if (location instanceof Location) {
      this.location = location;
    } else if (typeof location === 'string') {
      this.location = Location.fromFileFormat(location);
    } else if (location && typeof location === 'object') {
      this.location = Location.fromObject(location);
    } else {
      this.location = null;
    }
  }

  addOffer(offer) {
    if (!(offer instanceof Offer)) throw new Error("Nevalidna ponuda");
    if (this.saleType !== "AUKCIJA") throw new Error("Proizvod nije na aukciji");
    if (!this.isAuctionActive) throw new Error("Aukcija nije aktivna");

    if (offer.price <= this.currentHighestOffer) throw new Error("Ponuda mora biti veća od trenutne najviše ponude");

    this.offers.push(offer);
    this.currentHighestOffer = offer.price;
    this.currentBidder = offer.buyerId;
  }
}

module.exports = Product;

class Product {
  constructor(
    id,
    name,
    description,
    category,
    price,
    saleType,
    sellerId,
    createdAt,
    offers = [],
    status = "Na prodaju",
    buyerId,
    auctionEndDate = null,
    rejectionReason = null,
    deleted
  ) {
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
    this.offers = offers;
    this.currentHighestOffer = offers.length > 0 ? Math.max(...offers.map(o => o.price)) : 0;
    this.createdAt = createdAt || new Date().toLocaleDateString();
    this.status = status;
    this.sellerId = sellerId;
    this.buyerId = buyerId;
    this.currentBidder = null; 
    this.auctionEndDate = auctionEndDate;
    this.rejectionReason = rejectionReason;
    this.deleted = deleted; 
  }
}
module.exports = Product;

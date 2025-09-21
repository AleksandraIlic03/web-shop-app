const fs = require('fs');
const path = require('path');
const Product = require('../models/Product');

class ProductDAO {
  constructor() {
    this.filePath = path.join(__dirname, '../data/products.txt');
    this.products = {};
    this.loadProducts();
  }

  loadProducts() {
    if (!fs.existsSync(this.filePath)) return;
    const lines = fs.readFileSync(this.filePath, 'utf-8').split('\n');
    for (let line of lines) {
      line = line.trim();
      if (!line) continue;
      const [
        id,
        name,
        description,
        category,
        price,
        saleType,
        createdAt,
        status,
        buyer,
        currentBidder,
        auctionEnd,
        rejectionReason
      ] = line.split(';');
      const product = new Product(
        id,
        name,
        description,
        category,
        parseFloat(price),
        saleType,
        createdAt,
        status,
        buyer,
        auctionEnd,
        rejectionReason
      );
      product.currentBidder = currentBidder || null;
      this.products[id] = product;
    }
  }

  saveProducts() {
    const lines = Object.values(this.products).map(p =>
      [
        p.id,
        p.name,
        p.description,
        p.category,
        p.price,
        p.saleType,
        p.createdAt,
        p.status,
        p.buyer || "",
        p.currentBidder || "",
        p.auctionEnd || "",
        p.rejectionReason || ""
      ].join(';')
    );
    fs.writeFileSync(this.filePath, lines.join('\n'));
  }

  findAll() {
    return Object.values(this.products);
  }

  findProduct(id) {
    return this.products[id] || null;
  }

  save(product) {
    const maxId = Math.max(...Object.keys(this.products).map(x => parseInt(x)), 0);
    product.id = (maxId + 1).toString();
    this.products[product.id] = product;
    this.saveProducts();
    return product;
  }

  updateProduct(id, product) {
    if (!this.products[id]) return this.save(product);
    const p = this.products[id];
    p.name = product.name;
    p.description = product.description;
    p.category = product.category;
    p.price = product.price;
    p.saleType = product.saleType;
    this.saveProducts();
    return p;
  }

  deleteProduct(id) {
    if (!this.products[id]) return false;
    delete this.products[id];
    this.saveProducts();
    return true;
  }

  buyProduct(id, buyerUsername) {
    const product = this.findProduct(id);
    if (!product || product.status !== "Na prodaju") return null;
    product.status = "Obrada";
    product.buyer = buyerUsername;
    this.saveProducts();
    return product;
  }

  bidProduct(id, buyerUsername, offerPrice) {
    const product = this.findProduct(id);
    if (!product || product.saleType !== "AUKCIJA") return null;

    const now = new Date();
    if (product.auctionEnd && now > new Date(product.auctionEnd)) {
      product.status = "Obrada";
      this.saveProducts();
      return null;
    }

    if (offerPrice <= product.price) return null;

    product.price = offerPrice;
    product.currentBidder = buyerUsername;
    this.saveProducts();
    return product;
  }

  approveProduct(id) {
    const product = this.findProduct(id);
    if (!product || product.status !== "Obrada") return null;
    product.status = "Prodato";
    this.saveProducts();
    return product;
  }

  rejectProduct(id, reason) {
    const product = this.findProduct(id);
    if (!product || product.status !== "Obrada") return null;
    product.status = "Odbijeno";
    product.rejectionReason = reason;
    this.saveProducts();
    return product;
  }

  cancelPurchase(id, username) {
    const product = this.findProduct(id);
    if (!product || product.status !== "Obrada" || product.buyer !== username) return null;
    product.status = "Na prodaju";
    product.buyer = null;
    product.currentBidder = null;
    this.saveProducts();
    return product;
  }
}

module.exports = ProductDAO;
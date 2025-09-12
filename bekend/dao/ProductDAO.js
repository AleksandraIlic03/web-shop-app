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
      const [id, name, description, category, price, saleType, createdAt] = line.split(';');
      this.products[id] = new Product(id, name, description, category, parseFloat(price), saleType, createdAt);
    }
  }

  saveProducts() {
    const lines = Object.values(this.products).map(p => 
      `${p.id};${p.name};${p.description};${p.category};${p.price};${p.saleType};${p.createdAt}`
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
}

module.exports = ProductDAO;

const fs = require('fs');
const path = require('path');
const Category = require('../models/Category');

class CategoryDAO {
  constructor() {
    this.filePath = path.join(__dirname, '../data/categories.txt');
    this.categories = {};
    this.loadCategories();
  }

  loadCategories() {
    if (!fs.existsSync(this.filePath)) {
      // Kreiraj fajl sa default kategorijama
      this.initializeDefaultCategories();
      return;
    }

    const lines = fs.readFileSync(this.filePath, 'utf-8').split('\n');
    for (let line of lines) {
      line = line.trim();
      if (!line) continue;

      const category = Category.fromFileFormat(line);
      this.categories[category.id] = category;
    }
  }

  initializeDefaultCategories() {
    const defaultCategories = [
      'Elektronika',
      'Odeća',
      'Dekoracija',
      'Nameštaj',
      'Knjige',
      'Sport',
      'Igračke',
      'Muzika',
      'Automobili',
      'Nekretnine'
    ];

    defaultCategories.forEach((name, index) => {
      const category = new Category(String(index + 1), name);
      this.categories[category.id] = category;
    });

    this.saveCategories();
  }

  saveCategories() {
    const lines = Object.values(this.categories).map(c => c.toFileFormat());
    fs.writeFileSync(this.filePath, lines.join('\n'));
  }

  getAllCategories() {
    return Object.values(this.categories);
  }

  getCategoryById(id) {
    return this.categories[id];
  }

  getCategoryByName(name) {
    return Object.values(this.categories).find(
      c => c.name.toLowerCase() === name.toLowerCase()
    );
  }

  addCategory(name) {
    // Proveri da li kategorija već postoji
    const existing = this.getCategoryByName(name);
    if (existing) {
      throw new Error('Kategorija sa ovim nazivom već postoji');
    }

    // Generiši novi ID
    const ids = Object.keys(this.categories).map(Number);
    const newId = ids.length > 0 ? String(Math.max(...ids) + 1) : '1';

    const category = new Category(newId, name);
    this.categories[newId] = category;
    this.saveCategories();

    return category;
  }

  deleteCategory(id) {
    if (!this.categories[id]) {
      throw new Error('Kategorija ne postoji');
    }

    delete this.categories[id];
    this.saveCategories();
  }
}

module.exports = CategoryDAO;

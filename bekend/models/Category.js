class Category {
  constructor(id, name) {
    this.id = id;
    this.name = name;
  }

  toFileFormat() {
    return `${this.id};${this.name}`;
  }

  static fromFileFormat(line) {
    const parts = line.split(';');
    return new Category(parts[0], parts[1]);
  }
}

module.exports = Category;

class User {
  constructor(id, username, password, role, products) {
    if (!username || !username.trim()) throw new Error("Korisničko ime je obavezno");
    if (!password || !password.trim()) throw new Error("Lozinka je obavezna");
    if (!role || !["KUPAC", "PRODAVAC"].includes(role)) throw new Error("Uloga je obavezna");

    this.id = id;
    this.username = username;
    this.password = password;
    this.role = role;
    this.products = products ? products.split(',') : []; 
  }
  addProduct(productId) {
    if (!this.products.includes(productId)) {
      this.products.push(productId);
    }
  }
}

module.exports = User;

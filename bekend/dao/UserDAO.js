const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const { use } = require('../routes/products');


class UserDAO {
  constructor() {
    this.filePath = path.join(__dirname, '../data/users.txt');
    this.users = {};
    this.loadUsers();
  }

  loadUsers() {
    if (!fs.existsSync(this.filePath)) return;
    const lines = fs.readFileSync(this.filePath, 'utf-8').split('\n');
    for (let line of lines) {
        line = line.trim();
        if (!line) continue;
        const [id, username, password, role, products] = line.split(';');
        this.users[id] = new User(id, username, password, role, products);
    }
  }

  saveUsers() {
    const lines = Object.values(this.users).map(u =>
      [u.id, u.username, u.password, u.role, (u.products || []).join(",")].join(";")
    );
    fs.writeFileSync(this.filePath, lines.join("\n"));
  }

  updateUser(id, updatedUser) {
    if (!this.users[id]) return null;
    this.users[id] = updatedUser;
    this.saveUsers();
    return updatedUser;
  }

  findByUsername(username) {
    return Object.values(this.users).find(u => u.username === username) || null;
  }

  authenticate(username, password) {
    const user = this.findByUsername(username);
    if (!user || user.password !== password) return null;
    return user;
  }

  

}

module.exports = UserDAO;

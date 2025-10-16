const fs = require('fs');
const path = require('path');
const User = require('../models/User');

function ensureDirectoryExists(directory) {
  if (!fs.existsSync(directory)){
    fs.mkdirSync(directory, { recursive: true });
  }
}

class UserDAO {
  constructor() {
    this.filePath = path.join(__dirname, '../data/users.txt');
    this.imagesDir = path.join(__dirname, '../data/imagesOfProducts');
    this.users = {};
    
    ensureDirectoryExists(this.imagesDir);
    
    this.loadUsers();
  }

  loadUsers() {
    if (!fs.existsSync(this.filePath)) return;
    const lines = fs.readFileSync(this.filePath, 'utf-8').split('\n');
    let blockedCount = 0;
    for (let line of lines) {
      line = line.trim();
      if (!line) continue;
      
      const parts = line.split(';');
      
      if (parts.length >= 4) {
        const id = parts[0];
        const username = parts[1];
        const password = parts[2];
        const role = parts[3];
        const firstName = parts[4] || "";
        const lastName = parts[5] || "";
        const email = parts[6] || "";
        const phoneNumber = parts[7] || "";
        const products = parts[8] || "";
        const birthDate = parts[9] || null;
        const about = parts[10] || null;
        const profileImage = parts[11] || null;
        const blocked = parts[12] === "true";
        const averageRating = parseFloat(parts[13]) || 0;
        const reviewCount = parseInt(parts[14]) || 0;
        
        if (blocked === true) {
          console.log(`📖 UserDAO.loadUsers() - Učitan BLOKIRAN korisnik: ${id} (${username}), parts[12]="${parts[12]}"`);
          blockedCount++;
        }
        
        this.users[id] = new User(
          id, 
          username, 
          password, 
          role, 
          firstName, 
          lastName, 
          email, 
          phoneNumber, 
          products ? (products.trim() ? products.split(',') : []) : [],
          birthDate, 
          about, 
          profileImage,
          blocked,
          averageRating,
          reviewCount
        );
      }
    }
    console.log(`📖 UserDAO.loadUsers() - Učitano ${Object.keys(this.users).length} korisnika (${blockedCount} blokiranih)`);
  }

  saveProfileImage(userId, imageData) {
    if (!imageData || !imageData.startsWith('data:image')) {
      return null;
    }

    try {
      const matches = imageData.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        return null;
      }

      const imageType = matches[1];
      const base64Data = matches[2];
      const imageBuffer = Buffer.from(base64Data, 'base64');
      
      const imageName = `user_${userId}_profile.jpg`;
      const imagePath = path.join(this.imagesDir, imageName);
      
      fs.writeFileSync(imagePath, imageBuffer);
      
      return `data/imagesOfProducts/${imageName}`;
    } catch (error) {
      return null;
    }
  }

  saveUsers() {
    const lines = Object.values(this.users).map(u => {
      const line = [
        u.id, 
        u.username, 
        u.password, 
        u.role, 
        u.firstName || "", 
        u.lastName || "", 
        u.email || "", 
        u.phoneNumber || "", 
        Array.isArray(u.products) ? u.products.join(",") : "",
        u.birthDate || "",
        u.about || "",
        u.profileImage || "",
        u.blocked || false,
        u.averageRating || 0,
        u.reviewCount || 0
      ].join(";");
      
      if (u.blocked === true) {
        console.log(`💾 UserDAO.saveUsers() - Čuvam korisnika ${u.id} (${u.username}) sa blocked=${u.blocked}`);
      }
      
      return line;
    });
    
    try {
      fs.writeFileSync(this.filePath, lines.join("\n"));
      console.log(`💾 UserDAO.saveUsers() - Uspešno sačuvano ${lines.length} korisnika u ${this.filePath}`);
    } catch (error) {
    }
  }

  repairUsersFile() {
    this.saveUsers(); 
  }

  createUser(userData) {
    User.validateNewUser(userData);
    
    if (this.findByUsername(userData.username)) {
      throw new Error("Korisničko ime već postoji");
    }
    
    if (this.findByEmail(userData.email)) {
      throw new Error("Email adresa već postoji");
    }
    
    const nextId = this.getNextId();
    
    const newUser = new User(
      nextId,
      userData.username,
      userData.password,
      userData.role,
      userData.firstName,
      userData.lastName,
      userData.email,
      userData.phoneNumber,
      []
    );
    
    this.users[nextId] = newUser;
    this.saveUsers();
    
    return newUser;
  }

  getNextId() {
    const ids = Object.keys(this.users).map(id => parseInt(id));
    return ids.length > 0 ? Math.max(...ids) + 1 : 1;
  }

  updateUser(id, updatedFields) {
    const user = this.users[id];
    if (!user) return null;

    if (updatedFields.profileImage && updatedFields.profileImage.startsWith('data:image')) {
      const imagePath = this.saveProfileImage(id, updatedFields.profileImage);
      if (imagePath) {
        updatedFields.profileImage = imagePath;
      } else {
        delete updatedFields.profileImage;
      }
    }

    Object.keys(updatedFields).forEach(key => {
      if (updatedFields[key] !== undefined) {
        user[key] = updatedFields[key];
      }
    });
    
    this.saveUsers();
    return user;
  }

  findByUsername(username) {
    return Object.values(this.users).find(u => u.username === username) || null;
  }
  
  findByEmail(email) {
    return email ? Object.values(this.users).find(u => u.email === email) || null : null;
  }

  authenticate(username, password) {
    const user = this.findByUsername(username);
    if (!user || user.password !== password) return null;
    return user;
  }
  
  getUser(id) {
    return this.users[id] || null;
  }

  updateUserAverageRating(userId, averageRating, reviewCount) {
    const user = this.users[userId];
    if (user) {
      user.averageRating = parseFloat(averageRating.toFixed(2));
      user.reviewCount = reviewCount;
      this.saveUsers();
      return user;
    }
    return null;
  }
}

module.exports = UserDAO;
class User {
  constructor(
    id, 
    username, 
    password, 
    role, 
    firstName, 
    lastName, 
    email, 
    phoneNumber, 
    products,
    birthDate = null,
    about = null,
    profileImage = null,
    blocked = false,
    averageRating = 0,
    reviewCount = 0
  ) {
    if (!username || !username.trim()) throw new Error("Korisničko ime je obavezno");
    if (!password || !password.trim()) throw new Error("Lozinka je obavezna");
    if (!role || !["KUPAC", "PRODAVAC", "ADMINISTRATOR"].includes(role.toUpperCase())) throw new Error("Uloga je obavezna");

    this.id = id;
    this.username = username;
    this.password = password;
    this.role = role.toUpperCase();
    this.firstName = firstName || ""; 
    this.lastName = lastName || ""; 
    this.email = email || ""; 
    this.phoneNumber = phoneNumber || ""; 
    this.products = products ? (typeof products === 'string' ? products.split(',') : products) : [];
    this.birthDate = birthDate || null;
    this.about = about || null;
    this.profileImage = profileImage || null;
    this.blocked = blocked || false;
    this.averageRating = averageRating || 0;
    this.reviewCount = reviewCount || 0;
  }
  
  addProduct(productId) {
    if (!this.products.includes(productId)) {
      this.products.push(productId);
    }
  }

 
  static validateNewUser(userData) {
    if (!userData.username || userData.username.trim() === '') {
      throw new Error('Korisničko ime je obavezno');
    }
    if (!userData.password || userData.password.trim() === '') {
      throw new Error('Lozinka je obavezna');
    }
    if (!userData.role || !['KUPAC', 'PRODAVAC', 'ADMINISTRATOR'].includes(userData.role)) {
      throw new Error('Uloga mora biti KUPAC, PRODAVAC ili ADMINISTRATOR');
    }
    if (!userData.firstName || userData.firstName.trim() === '') {
      throw new Error('Ime je obavezno');
    }
    if (!userData.lastName || userData.lastName.trim() === '') {
      throw new Error('Prezime je obavezno');
    }
    if (!userData.email || userData.email.trim() === '') {
      throw new Error('Email je obavezan');
    }
  }
}

module.exports = User;

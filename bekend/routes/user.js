const express = require('express');
const router = express.Router();
const UserDAO = require('../dao/UserDAO');
const dao = new UserDAO();
const fs = require('fs');
const path = require('path');

router.get('/suspicious', (req, res) => {
  try {
    dao.loadUsers();
    const OfferDAO = require('../dao/OfferDAO');
    const offerDAO = new OfferDAO();
    
    const allUsers = Object.values(dao.users).filter(user => user.role === 'KUPAC');
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const suspiciousUsers = allUsers.map(user => {
      const userOffers = Object.values(offerDAO.offers).filter(offer => 
        offer.buyerId === user.id && 
        offer.status === 'OTKAZANO' &&
        new Date(offer.createdAt) >= thirtyDaysAgo
      );
      
      const cancellationsLast30Days = userOffers.length;
      
      if (cancellationsLast30Days > 5) {
        const sortedOffers = userOffers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const lastCancellationDate = sortedOffers.length > 0 ? sortedOffers[0].createdAt : null;
        
        const { password, ...userWithoutPassword } = user;
        return {
          ...userWithoutPassword,
          cancellationsLast30Days,
          lastCancellationDate
        };
      }
      return null;
    }).filter(user => user !== null);
    
    res.json(suspiciousUsers);
  } catch (error) {
    console.error('Error getting suspicious users:', error);
    res.status(500).json({ message: "Greška pri dobijanju sumnjivих korisnika" });
  }
});

router.get('/', (req, res) => {
  try {
    dao.loadUsers();
    const users = Object.values(dao.users).map(user => {
      const { password, ...userWithoutPassword } = user;
      if (userWithoutPassword.profileImage && !userWithoutPassword.profileImage.startsWith('http')) {
        userWithoutPassword.profileImage = `http://localhost:3000/${userWithoutPassword.profileImage}`;
      }
      return userWithoutPassword;
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Greška pri dobijanju liste korisnika" });
  }
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  dao.loadUsers();
  
  const user = dao.authenticate(username, password);
  if (user) {
   
    if (user.blocked) {
      return res.status(403).json({ 
        message: "Vaš nalog je blokiran i ne možete se ulogovati. Kontaktirajte administratora.",
        blocked: true
      });
    }
    res.json(user); 
  } else {
    res.status(401).json({ message: "Nepravilno korisničko ime ili lozinka" });
  }
});

router.post('/register', (req, res) => {
  const { username, password, firstName, lastName, email, phoneNumber, role } = req.body;
  
  try {
    if (!username || !password || !firstName || !lastName || !email || !phoneNumber || !role) {
      return res.status(400).json({ message: "Sva polja su obavezna" });
    }
    
    const validRole = role.toLowerCase() === 'buyer' ? 'KUPAC' : 
                    role.toLowerCase() === 'seller' ? 'PRODAVAC' :
                    role.toLowerCase() === 'admin' ? 'ADMINISTRATOR' : null;
    
    if (!validRole) {
      return res.status(400).json({ message: "Nevalidna uloga korisnika" });
    }
    
    const userData = {
      username,
      password,
      firstName,
      lastName,
      email,
      phoneNumber,
      role: validRole
    };
    
    const newUser = dao.createUser(userData);
    
    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
    
  } catch (error) {
    if (error.message.includes("već postoji")) {
      return res.status(409).json({ message: error.message });
    }
    res.status(500).json({ message: "Greška prilikom registracije" });
  }
});

router.get('/check-username/:username', (req, res) => {
  const { username } = req.params;
  const exists = dao.findByUsername(username) !== null;
  res.json({ exists });
});

router.get('/check-email/:email', (req, res) => {
  const { email } = req.params;
  const exists = dao.findByEmail(email) !== null;
  res.json({ exists });
});

router.get('/check-phone/:phone', (req, res) => {
  const { phone } = req.params;
  const exists = dao.findByPhone(phone) !== null;
  res.json({ exists });
});

router.get('/available-images', (req, res) => {
  try {
    const imagesDirectory = path.join(__dirname, '../data/imagesOfProducts');
    
    if (!fs.existsSync(imagesDirectory)) {
      return res.json([]);
    }
    
    const allFiles = fs.readdirSync(imagesDirectory);
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    
    const imageList = allFiles
      .filter(filename => {
        const extension = path.extname(filename).toLowerCase();
        return imageExtensions.includes(extension);
      })
      .map(filename => ({
        name: filename,
        relativePath: `data/imagesOfProducts/${filename}`,
        fullUrl: `http://localhost:3000/data/imagesOfProducts/${filename}`
      }));
    
    res.json(imageList);
  } catch (error) {
    res.status(500).json({ message: "Greška pri dobijanju liste slika" });
  }
});

router.get('/:id', (req, res) => {
  try {
    dao.loadUsers();
    const { id } = req.params;
    const user = dao.getUser(id);
    
    if (!user) {
      return res.status(404).json({ message: "Korisnik nije pronađen" });
    }
    
    const { password, ...userWithoutPassword } = user;
    
    if (userWithoutPassword.profileImage && !userWithoutPassword.profileImage.startsWith('http')) {
      userWithoutPassword.profileImage = `http://localhost:3000/${userWithoutPassword.profileImage}`;
    }
    
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ message: "Greška prilikom dobavljanja podataka korisnika" });
  }
});

// Blokiranje/odblokiranje korisnika
router.put('/:id/block', (req, res) => {
  try {
    const { id } = req.params;
    const { blocked } = req.body;
    
    const user = dao.getUser(id);
    if (!user) {
      return res.status(404).json({ message: "Korisnik nije pronađen" });
    }
    
    user.blocked = blocked;
    dao.saveUsers();
    
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('Error blocking user:', error);
    res.status(500).json({ message: "Greška pri blokiranju korisnika" });
  }
});

router.put('/:id/basic', (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, phoneNumber, birthDate, about, profileImage } = req.body;
    
    const user = dao.getUser(id);
    if (!user) {
      return res.status(404).json({ message: "Korisnik nije pronađen" });
    }
    
    const updatedFields = {
      firstName: firstName !== undefined ? firstName : user.firstName,
      lastName: lastName !== undefined ? lastName : user.lastName,
      phoneNumber: phoneNumber !== undefined ? phoneNumber : user.phoneNumber,
      birthDate: birthDate !== undefined ? birthDate : user.birthDate,
      about: about !== undefined ? about : user.about,
      profileImage: profileImage !== undefined ? profileImage : user.profileImage,
    };
    
    // If phoneNumber is being changed, ensure it's unique
    if (phoneNumber !== undefined && phoneNumber !== user.phoneNumber) {
      const existing = dao.findByPhone(phoneNumber);
      if (existing && existing.id !== user.id) {
        return res.status(409).json({ message: "Broj telefona već postoji" });
      }
    }
    
    const updatedUser = dao.updateUser(id, updatedFields);
    
    const { password, ...userWithoutPassword } = updatedUser;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ message: "Greška prilikom ažuriranja podataka" });
  }
});

router.put('/:id/secure', (req, res) => {
  try {
    const { id } = req.params;
    const { currentPassword, newUsername, newEmail, newPassword } = req.body;
    
    const user = dao.getUser(id);
    if (!user) {
      return res.status(404).json({ message: "Korisnik nije pronađen" });
    }
    
    if (user.password !== currentPassword) {
      return res.status(401).json({ message: "Trenutna lozinka nije ispravna" });
    }
    
    const updatedFields = {};
    
    if (newUsername && newUsername !== user.username) {
      const existingUser = dao.findByUsername(newUsername);
      if (existingUser && existingUser.id !== user.id) {
        return res.status(409).json({ message: "Korisničko ime već postoji" });
      }
      updatedFields.username = newUsername;
    }
    
    if (newEmail && newEmail !== user.email) {
      const existingEmail = dao.findByEmail(newEmail);
      if (existingEmail && existingEmail.id !== user.id) {
        return res.status(409).json({ message: "Email adresa već postoji" });
      }
      updatedFields.email = newEmail;
    }
    
    if (newPassword) {
      updatedFields.password = newPassword;
    }
    
    if (Object.keys(updatedFields).length === 0) {
      return res.status(400).json({ message: "Nema podataka za ažuriranje" });
    }
    
    const updatedUser = dao.updateUser(id, updatedFields);
    
    const { password, ...userWithoutPassword } = updatedUser;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ message: `Greška: ${error.message}` });
  }
});


router.put('/:id/block', (req, res) => {
  try {
    const { id } = req.params;
    const { blocked } = req.body;
    
    const user = dao.getUser(id);
    if (!user) {
      return res.status(404).json({ message: "Korisnik nije pronađen" });
    }
    
   
    if (user.role === 'ADMINISTRATOR') {
      return res.status(403).json({ message: "Ne možete blokirati administratora" });
    }
    
    const updatedUser = dao.updateUser(id, { blocked });
    
    const { password, ...userWithoutPassword } = updatedUser;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ message: "Greška prilikom blokiranja/odblokiranja korisnika" });
  }
});

module.exports = router;
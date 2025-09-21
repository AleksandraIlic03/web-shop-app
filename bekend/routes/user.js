const express = require('express');
const router = express.Router();
const UserDAO = require('../dao/UserDAO');
const dao = new UserDAO();

// test ruta da vidiš da router radi
router.get('/', (req, res) => {
  res.send('User router is working');
});

// POST /user/login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = dao.authenticate(username, password);
  if (user) {
    res.json(user); // vraća ceo user objekat
  } else {
    res.status(401).json({ message: "Nepravilno korisničko ime ili lozinka" });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const CategoryDAO = require('../dao/CategoryDAO');

const categoryDAO = new CategoryDAO();

// Dobijanje svih kategorija
router.get('/', (req, res) => {
  try {
    const categories = categoryDAO.getAllCategories();
    res.json(categories);
  } catch (error) {
    console.error('Greška pri dobijanju kategorija:', error);
    res.status(500).json({ error: 'Greška na serveru' });
  }
});

// Dodavanje nove kategorije
router.post('/', (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Naziv kategorije je obavezan' });
    }

    const category = categoryDAO.addCategory(name.trim());
    res.status(201).json({
      message: 'Kategorija uspešno dodata',
      category
    });
  } catch (error) {
    console.error('Greška pri dodavanju kategorije:', error);
    if (error.message === 'Kategorija sa ovim nazivom već postoji') {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Greška na serveru' });
    }
  }
});

module.exports = router;

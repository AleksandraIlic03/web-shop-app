const express = require('express');
const router = express.Router();
const ProductDAO = require('../dao/ProductDAO');
const Product = require('../models/Product');
const dao = new ProductDAO();

// GET /products
router.get('/', (req, res) => {
  res.json(dao.findAll());
});

// GET /products/:id
router.get('/:id', (req, res) => {
  const product = dao.findProduct(req.params.id);
  res.json(product || {});
});

// POST /products
router.post('/', (req, res) => {
  const p = new Product(null, req.body.name, req.body.description, req.body.category, req.body.price, req.body.saleType);
  res.json(dao.save(p));
});

// PUT /products/:id
router.put('/:id', (req, res) => {
  const p = new Product(req.params.id, req.body.name, req.body.description, req.body.category, req.body.price, req.body.saleType);
  res.json(dao.updateProduct(req.params.id, p));
});

// DELETE /products/:id
router.delete('/:id', (req, res) => {
  res.json({ success: dao.deleteProduct(req.params.id) });
});

module.exports = router;

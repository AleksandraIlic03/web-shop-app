const express = require('express');
const router = express.Router();
const ProductDAO = require('../dao/ProductDAO');
const Product = require('../models/Product');
const dao = new ProductDAO();

router.get('/', (req, res) => {
  res.json(dao.findAll());
});

router.get('/requests', (req, res) => {
  res.json(dao.findAllByStatus("Obrada"));
});


// Odobri zahtev
router.post('/:id/approve', (req, res) => {
  const product = dao.approveProduct(req.params.id);
  if (!product) {
    return res.status(400).json({ 
      message: "Proizvod nije pronađen ili nije u statusu 'Obrada'" 
    });
  }
  res.json(product);
});

// Odbij zahtev
router.post('/:id/reject', (req, res) => {
  const { reason } = req.body;
  
  if (!reason || !reason.trim()) {
    return res.status(400).json({ 
      message: "Razlog odbijanja je obavezan" 
    });
  }
  
  const product = dao.rejectProduct(req.params.id, reason);
  if (!product) {
    return res.status(400).json({ 
      message: "Proizvod nije pronađen ili nije u statusu 'Obrada'" 
    });
  }
  res.json(product);
  });

  router.get('/:id', (req, res) => {
    const product = dao.findProduct(req.params.id);
    res.json(product || {});
  });

  router.post('/', (req, res) => {
    try {
      console.log("Received product data:", req.body); // Debug log
      
      const p = new Product(
        null,
        req.body.name,
        req.body.image || null, // ✅ Image polje
        req.body.description,
        req.body.category,
        req.body.price,
        req.body.saleType,
        req.body.sellerId
      );
      
      const savedProduct = dao.save(p);
      console.log("Product saved:", savedProduct); // Debug log
      res.json(savedProduct);
    } catch (err) {
      console.error("Error creating product:", err);
      res.status(400).json({ message: err.message });
    }
  });

router.put('/:id', (req, res) => {
  const p = new Product(
    req.params.id,
    req.body.name,
    req.body.description,
    req.body.category,
    req.body.price,
    req.body.saleType,
    req.body.sellerId
  );
  res.json(dao.updateProduct(req.params.id, p));
});

router.delete('/:id', (req, res) => {
  res.json({ success: dao.deleteProduct(req.params.id) });
});

router.post('/:id/buy', (req, res) => {
  const { userId } = req.body; 
  const product = dao.buyProduct(req.params.id, userId);
  if (!product) return res.status(400).json({ message: "Proizvod nije dostupan za kupovinu" });
  res.json(product);
});

// Dohvati sve ponude
router.get('/:id/offers', (req, res) => {
  const product = dao.findProduct(req.params.id);
  if (!product) return res.status(404).json([]);
  res.json(product.offers);
});


router.post('/:id/endAuction', (req, res) => {
  const { id } = req.params;
  try {
    const product = dao.endAuction(id);
    if (!product) {
      return res.status(404).json({ message: "Proizvod nije pronađen ili aukcija nije aktivna" });
    }
    res.json({ message: "Aukcija završena", product });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/:id/auction', (req, res) => {
  const { buyerId, price } = req.body;
  const product = dao.bidProduct(req.params.id, buyerId, Number(price));
  if (!product) return res.status(400).json({ message: "Ponuda nije validna ili aukcija nije aktivna" });
  res.json(product);
});


router.post("/:id/cancelPurchase", (req, res) => {
  const { id } = req.params;

  try {
    const product = dao.cancelPurchase(id);

    if (!product) {
      return res.status(404).json({ message: "Proizvod nije pronađen." });
    }

    return res.json(product);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

module.exports = router;
